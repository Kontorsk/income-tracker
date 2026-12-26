import { describe, expect, it } from 'vitest';
import {
  buildSummarySeries,
  calcMonthSummary,
  entriesForMonth,
  entryExpenseTotal,
  entryGrossHourly,
  entryHoursTotal,
  entryIncomeTotal,
  entryNetHourly,
  findEntryByDate,
  getLastMonths,
  sourceHourly,
} from '@/entities/entry';
import { createEmptyData, type AppData, type DayEntry } from '@/entities/entry';

function makeEntry(
  date: string,
  values: {
    incomes?: Array<{ amount: number; hours?: number | null; comment?: string }>;
    expenses?: Array<{ amount: number; comment?: string }>;
    note?: string;
  },
): DayEntry {
  return {
    id: `id-${date}`,
    date,
    incomes: (values.incomes ?? []).map((item, index) => ({
      id: `inc-${index}`,
      amount: item.amount,
      hours: item.hours ?? null,
      comment: item.comment ?? '',
    })),
    expenses: (values.expenses ?? []).map((item, index) => ({
      id: `exp-${index}`,
      amount: item.amount,
      comment: item.comment ?? '',
    })),
    note: values.note ?? '',
  };
}

function dataWith(entries: DayEntry[]): AppData {
  const data = createEmptyData();
  data.entries = entries;
  return data;
}

describe('income domain', () => {
  it('считает дневные показатели: доход с часами, доход без часов и расход', () => {
    const entry = makeEntry('2026-12-03', {
      incomes: [
        { amount: 18500, hours: 4.5, comment: 'Проект «Вектор»' },
        { amount: 3000, comment: 'Консультация' },
      ],
      expenses: [{ amount: 1200, comment: 'материалы' }],
    });
    expect(entryIncomeTotal(entry)).toBe(21500);
    expect(entryHoursTotal(entry)).toBe(4.5);
    expect(entryExpenseTotal(entry)).toBe(1200);
    expect(sourceHourly(18500, 4.5)).toBe(4111.11);
    expect(sourceHourly(3000, 0)).toBeNull();
    expect(entryGrossHourly(entry)).toBe(4777.78);
    expect(entryNetHourly(entry)).toBe(4511.11);
  });

  it('день только с доходом без часов', () => {
    const entry = makeEntry('2026-12-18', {
      incomes: [{ amount: 3000, comment: 'Консультация' }],
    });
    expect(entryIncomeTotal(entry)).toBe(3000);
    expect(entryHoursTotal(entry)).toBe(0);
    expect(entryGrossHourly(entry)).toBeNull();
    expect(entryNetHourly(entry)).toBeNull();
  });

  it('сводка за декабрь 2026', () => {
    const data = dataWith([
      makeEntry('2026-12-03', {
        incomes: [
          { amount: 18500, hours: 4.5, comment: 'Проект «Вектор»' },
          { amount: 3000, comment: 'Консультация' },
        ],
        expenses: [{ amount: 1200, comment: 'материалы' }],
      }),
      makeEntry('2026-12-10', {
        incomes: [{ amount: 21000, hours: 5, comment: 'Проект «Вектор»' }],
        expenses: [{ amount: 600, comment: 'транспорт' }],
      }),
      makeEntry('2026-12-18', {
        incomes: [
          { amount: 15000, hours: 3.5, comment: 'Студия «Орбита»' },
          { amount: 3500, comment: 'Консультация' },
        ],
        expenses: [{ amount: 1500, comment: 'аренда' }],
      }),
    ]);
    const summary = calcMonthSummary(data, '2026-12');
    expect(summary.incomeTotal).toBe(61000);
    expect(summary.expenseTotal).toBe(3300);
    expect(summary.net).toBe(57700);
    expect(summary.hoursTotal).toBe(13);
    expect(summary.grossHourly).toBe(4692.31);
    expect(summary.netHourly).toBe(4438.46);
    expect(summary.sources).toEqual([
      {
        key: 'проект «вектор»',
        name: 'Проект «Вектор»',
        income: 39500,
        hours: 9.5,
        hourly: 4157.89,
      },
      {
        key: 'консультация',
        name: 'Консультация',
        income: 6500,
        hours: 0,
        hourly: null,
      },
      {
        key: 'студия «орбита»',
        name: 'Студия «Орбита»',
        income: 15000,
        hours: 3.5,
        hourly: 4285.71,
      },
    ]);
  });

  it('сводка с двумя доходами и часами', () => {
    const data = dataWith([
      makeEntry('2026-11-12', {
        incomes: [
          { amount: 24000, hours: 6, comment: 'Проект «Вектор»' },
          { amount: 12000, hours: 3, comment: 'Студия «Орбита»' },
        ],
        expenses: [{ amount: 2700 }],
      }),
    ]);
    const summary = calcMonthSummary(data, '2026-11');
    expect(summary.incomeTotal).toBe(36000);
    expect(summary.net).toBe(33300);
    expect(summary.hoursTotal).toBe(9);
    expect(summary.grossHourly).toBe(4000);
    expect(summary.netHourly).toBe(3700);
    expect(summary.sources.find((s) => s.key === 'проект «вектор»')?.hourly).toBe(4000);
    expect(summary.sources.find((s) => s.key === 'студия «орбита»')?.hourly).toBe(4000);
  });

  it('группирует доходы по описанию без учёта регистра и без описания', () => {
    const data = dataWith([
      makeEntry('2026-12-01', {
        incomes: [
          { amount: 100, hours: 1, comment: 'Студия' },
          { amount: 50, comment: '' },
        ],
      }),
      makeEntry('2026-12-02', {
        incomes: [
          { amount: 200, hours: 3, comment: 'студия' },
          { amount: 25, comment: '   ' },
        ],
      }),
    ]);
    const summary = calcMonthSummary(data, '2026-12');
    expect(summary.sources).toHaveLength(2);
    expect(summary.sources.find((s) => s.key === 'студия')).toMatchObject({
      name: 'Студия',
      income: 300,
      hours: 4,
      hourly: 75,
    });
    expect(summary.sources.find((s) => s.key === '__no_comment__')).toMatchObject({
      name: 'Без описания',
      income: 75,
      hours: 0,
      hourly: null,
    });
  });

  it('пустой месяц даёт нули и null-ставки', () => {
    const summary = calcMonthSummary(createEmptyData(), '2026-12');
    expect(summary).toMatchObject({
      daysCount: 0,
      incomeTotal: 0,
      expenseTotal: 0,
      net: 0,
      hoursTotal: 0,
      grossHourly: null,
      netHourly: null,
      sources: [],
    });
  });

  it('выбирает записи месяца и сортирует по дате', () => {
    const entries = [
      makeEntry('2026-12-15', { incomes: [{ amount: 1, comment: 'Консультация' }] }),
      makeEntry('2026-12-03', { incomes: [{ amount: 2, comment: 'Консультация' }] }),
      makeEntry('2026-11-30', { incomes: [{ amount: 3, comment: 'Консультация' }] }),
    ];
    expect(entriesForMonth(entries, '2026-12').map((e) => e.date)).toEqual([
      '2026-12-03',
      '2026-12-15',
    ]);
    expect(findEntryByDate(entries, '2026-12-15')?.incomes[0]?.amount).toBe(1);
  });

  it('строит последние 6 месяцев и серию', () => {
    expect(getLastMonths('2026-12', 6)).toEqual([
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ]);
    const data = dataWith([
      makeEntry('2026-11-10', { incomes: [{ amount: 1000, hours: 2, comment: 'Студия' }] }),
      makeEntry('2026-12-10', { incomes: [{ amount: 2000, hours: 4, comment: 'Студия' }] }),
    ]);
    const series = buildSummarySeries(data, '2026-12', 6);
    expect(series).toHaveLength(6);
    expect(series[4]?.net).toBe(1000);
    expect(series[5]?.net).toBe(2000);
  });
});
