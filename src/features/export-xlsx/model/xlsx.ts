import writeXlsxFile, {
  type CellObject,
  type Row,
  type Sheet,
} from 'write-excel-file/universal-single-thread';
import {
  calcMonthSummary,
  entriesForMonth,
  entryExpenseTotal,
  formatExpenseDetails,
  incomeHourly,
  type AppData,
  type DayEntry,
} from '@/entities/entry';
import { formatMonthTitle, formatWeekdayShort, isValidMonthString, round2 } from '@/shared/lib/time';

const FONT = 'Calibri';
const HEADER_BG = '#EEF2FF';
const HEADER_TEXT = '#3730A3';

type CellStyle = Omit<Partial<CellObject>, 'value' | 'type'>;

function textCell(value: string, style: CellStyle = {}): CellObject {
  return { value, type: String, fontFamily: FONT, fontSize: 11, ...style };
}

function numberCell(value: number, format: string, style: CellStyle = {}): CellObject {
  return { value: round2(value), type: Number, format, fontFamily: FONT, fontSize: 11, ...style };
}

function moneyCell(value: number, style: CellStyle = {}): CellObject {
  return numberCell(value, '#,##0.00" ₽"', style);
}

function hoursCell(value: number, style: CellStyle = {}): CellObject {
  return numberCell(value, '0.00" ч"', style);
}

function rateCell(value: number, style: CellStyle = {}): CellObject {
  return numberCell(value, '#,##0.00" ₽/ч"', style);
}

function titleCell(value: string, style: CellStyle = {}): CellObject {
  return textCell(value, { fontWeight: 'bold', fontSize: 14, ...style });
}

function sectionCell(value: string, style: CellStyle = {}): CellObject {
  return textCell(value, { fontWeight: 'bold', ...style });
}

function headerCell(value: string, style: CellStyle = {}): CellObject {
  return textCell(value, {
    fontWeight: 'bold',
    backgroundColor: HEADER_BG,
    textColor: HEADER_TEXT,
    align: 'center',
    ...style,
  });
}

function dateCell(dateIso: string): CellObject {
  const [year, month, day] = dateIso.split('-').map(Number);
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1));
  return {
    value: date,
    type: Date,
    format: `dd.mm.yyyy" ${formatWeekdayShort(dateIso)}"`,
    fontFamily: FONT,
    fontSize: 11,
  };
}

function sumExpensesByComment(entries: DayEntry[]): Array<{ name: string; amount: number }> {
  const map = new Map<string, { name: string; amount: number }>();
  for (const entry of entries) {
    for (const expense of entry.expenses) {
      const comment = expense.comment.trim();
      const key = comment ? comment.toLowerCase() : '__none__';
      const current = map.get(key) ?? { name: comment || 'Без описания', amount: 0 };
      current.amount += expense.amount;
      map.set(key, current);
    }
  }
  return [...map.values()]
    .map((item) => ({ ...item, amount: round2(item.amount) }))
    .sort((a, b) => b.amount - a.amount);
}

function summaryRows(data: AppData, month: string): Row[] {
  const summary = calcMonthSummary(data, month);
  const entries = entriesForMonth(data.entries, month);
  const rows: Row[] = [];
  rows.push([titleCell(`Сводка за ${formatMonthTitle(month)}`, { columnSpan: 7 })]);
  rows.push([]);

  rows.push([sectionCell('Итоги месяца')]);
  rows.push([headerCell('Показатель', { align: 'left' }), headerCell('Значение', { align: 'left' })]);
  rows.push([textCell('Доход'), moneyCell(summary.incomeTotal)]);
  rows.push([textCell('Расход'), moneyCell(summary.expenseTotal)]);
  rows.push([sectionCell('Чистый доход'), moneyCell(summary.net, { fontWeight: 'bold' })]);
  rows.push([textCell('Часы'), hoursCell(summary.hoursTotal)]);
  rows.push([
    textCell('Средний ₽/ч'),
    summary.grossHourly !== null ? rateCell(summary.grossHourly) : null,
  ]);
  rows.push([textCell('Чистый ₽/ч'), summary.netHourly !== null ? rateCell(summary.netHourly) : null]);
  rows.push([]);

  rows.push([sectionCell('Доходы по описаниям')]);
  rows.push([
    headerCell('Доход', { align: 'left' }),
    headerCell('Сумма', { align: 'right' }),
    headerCell('Часы', { align: 'right' }),
    headerCell('₽/час', { align: 'right' }),
  ]);
  for (const source of summary.sources) {
    rows.push([
      textCell(source.name),
      moneyCell(source.income),
      source.hours > 0 ? hoursCell(source.hours) : null,
      source.hourly !== null ? rateCell(source.hourly) : null,
    ]);
  }
  rows.push([
    sectionCell('Итого'),
    moneyCell(summary.incomeTotal, { fontWeight: 'bold' }),
    hoursCell(summary.hoursTotal, { fontWeight: 'bold' }),
    summary.grossHourly !== null ? rateCell(summary.grossHourly, { fontWeight: 'bold' }) : null,
  ]);
  rows.push([]);

  const expenseGroups = sumExpensesByComment(entries);
  rows.push([sectionCell('Расходы по описаниям')]);
  rows.push([headerCell('Расход', { align: 'left' }), headerCell('Сумма', { align: 'right' })]);
  for (const group of expenseGroups) {
    rows.push([textCell(group.name), moneyCell(group.amount)]);
  }
  rows.push([sectionCell('Итого'), moneyCell(summary.expenseTotal, { fontWeight: 'bold' })]);

  return rows;
}

function entryRows(entries: DayEntry[]): Row[] {
  const rows: Row[] = [
    [
      headerCell('Дата', { rowSpan: 2, alignVertical: 'center' }),
      headerCell('Доход', { columnSpan: 4 }),
      null,
      null,
      null,
      headerCell('Расход', { columnSpan: 2 }),
      null,
    ],
    [
      null,
      headerCell('Описание', { align: 'left' }),
      headerCell('Сумма'),
      headerCell('Часы'),
      headerCell('₽/час'),
      headerCell('Описание', { align: 'left' }),
      headerCell('Сумма'),
    ],
  ];

  for (const entry of entries) {
    const expenseDescription = formatExpenseDetails(entry);
    const expenseTotal = entryExpenseTotal(entry);
    const expenseCells: [Row[number], Row[number]] = [
      expenseDescription ? textCell(expenseDescription) : null,
      expenseTotal > 0 ? moneyCell(expenseTotal) : null,
    ];

    if (entry.incomes.length === 0) {
      rows.push([dateCell(entry.date), null, null, null, null, ...expenseCells]);
      continue;
    }

    for (const income of entry.incomes) {
      const comment = income.comment.trim();
      const hours = income.hours;
      const rate = incomeHourly(income.amount, hours);
      rows.push([
        dateCell(entry.date),
        comment ? textCell(comment) : null,
        moneyCell(income.amount),
        hours !== null && hours > 0 ? hoursCell(hours) : null,
        rate !== null ? rateCell(rate) : null,
        ...expenseCells,
      ]);
    }
  }

  return rows;
}

function buildMonthRows(data: AppData, month: string): Row[] {
  const rows = summaryRows(data, month);
  rows.push([]);
  rows.push([titleCell(`Записи за ${formatMonthTitle(month)}`, { columnSpan: 7 })]);
  rows.push(...entryRows(entriesForMonth(data.entries, month)));
  return rows;
}

function sheetName(month: string): string {
  return formatMonthTitle(month).slice(0, 31);
}

export async function buildReportXlsx(data: AppData, months: string[]): Promise<Uint8Array> {
  const sheetMonths = [...new Set(months)].filter(isValidMonthString).sort();
  if (sheetMonths.length === 0) throw new Error('Укажите отчётный период');

  const sheets: Sheet<Blob | ArrayBuffer>[] = sheetMonths.map((month) => ({
    sheet: sheetName(month),
    data: buildMonthRows(data, month),
    columns: [
      { width: 16 },
      { width: 22 },
      { width: 14 },
      { width: 12 },
      { width: 12 },
      { width: 22 },
      { width: 14 },
    ],
  }));

  const buffer = await writeXlsxFile(sheets, { fontFamily: FONT, fontSize: 11 }).toArrayBuffer();
  return new Uint8Array(buffer);
}
