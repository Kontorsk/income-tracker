import { addMonths, format, parseISO } from 'date-fns';
import type { AppData, DayEntry } from './types';
import { round2 } from '@/shared/lib/time';

export interface NameAggregate {
  key: string;
  name: string;
  income: number;
  hours: number;
}

const NO_COMMENT_KEY = '__no_comment__';
const NO_COMMENT_LABEL = 'Без описания';

export function sourceHourly(income: number, hours: number): number | null {
  return hours > 0 ? round2(income / hours) : null;
}

export function incomeHourly(income: number, hours: number | null): number | null {
  return hours !== null && hours > 0 ? sourceHourly(income, hours) : null;
}

export function aggregateEntryIncomes(entry: DayEntry): NameAggregate[] {
  const map = new Map<string, NameAggregate>();
  for (const item of entry.incomes) {
    const comment = item.comment.trim();
    const key = comment ? comment.toLowerCase() : NO_COMMENT_KEY;
    const name = comment || NO_COMMENT_LABEL;
    const current = map.get(key) ?? { key, name, income: 0, hours: 0 };
    current.income += item.amount;
    current.hours += item.hours ?? 0;
    map.set(key, current);
  }
  return [...map.values()].map((item) => ({
    ...item,
    income: round2(item.income),
    hours: round2(item.hours),
  }));
}

export function entryIncomeTotal(entry: DayEntry): number {
  return round2(entry.incomes.reduce((sum, item) => sum + item.amount, 0));
}

export function entryExpenseTotal(entry: DayEntry): number {
  return round2(entry.expenses.reduce((sum, item) => sum + item.amount, 0));
}

export function entryHoursTotal(entry: DayEntry): number {
  return round2(entry.incomes.reduce((sum, item) => sum + (item.hours ?? 0), 0));
}

export function entryGrossHourly(entry: DayEntry): number | null {
  const hours = entryHoursTotal(entry);
  if (hours <= 0) return null;
  return round2(entryIncomeTotal(entry) / hours);
}

export function entryNetHourly(entry: DayEntry): number | null {
  const hours = entryHoursTotal(entry);
  if (hours <= 0) return null;
  return round2((entryIncomeTotal(entry) - entryExpenseTotal(entry)) / hours);
}

export function entriesForMonth(entries: DayEntry[], month: string): DayEntry[] {
  return entries
    .filter((entry) => entry.date.startsWith(month))
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function findEntryByDate(entries: DayEntry[], date: string): DayEntry | undefined {
  return entries.find((entry) => entry.date === date);
}

export interface SourceSummary {
  key: string;
  name: string;
  income: number;
  hours: number;
  hourly: number | null;
}

export interface MonthSummary {
  month: string;
  daysCount: number;
  incomeTotal: number;
  expenseTotal: number;
  net: number;
  hoursTotal: number;
  sources: SourceSummary[];
  grossHourly: number | null;
  netHourly: number | null;
}

export function calcMonthSummary(data: AppData, month: string): MonthSummary {
  const entries = entriesForMonth(data.entries, month);
  const map = new Map<string, SourceSummary>();

  for (const entry of entries) {
    for (const aggregate of aggregateEntryIncomes(entry)) {
      const current = map.get(aggregate.key) ?? {
        key: aggregate.key,
        name: aggregate.name,
        income: 0,
        hours: 0,
        hourly: null,
      };
      current.income += aggregate.income;
      current.hours += aggregate.hours;
      map.set(aggregate.key, current);
    }
  }

  const sources: SourceSummary[] = [...map.values()].map((source) => {
    const income = round2(source.income);
    const hours = round2(source.hours);
    return { ...source, income, hours, hourly: sourceHourly(income, hours) };
  });

  const incomeTotal = round2(sources.reduce((sum, source) => sum + source.income, 0));
  const expenseTotal = round2(entries.reduce((sum, entry) => sum + entryExpenseTotal(entry), 0));
  const hoursTotal = round2(sources.reduce((sum, source) => sum + source.hours, 0));
  const net = round2(incomeTotal - expenseTotal);

  return {
    month,
    daysCount: entries.length,
    incomeTotal,
    expenseTotal,
    net,
    hoursTotal,
    sources,
    grossHourly: hoursTotal > 0 ? round2(incomeTotal / hoursTotal) : null,
    netHourly: hoursTotal > 0 ? round2(net / hoursTotal) : null,
  };
}

export function getLastMonths(endMonth: string, count = 6): string[] {
  const end = parseISO(`${endMonth}-01`);
  const months: string[] = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    months.push(format(addMonths(end, -index), 'yyyy-MM'));
  }
  return months;
}

export function buildSummarySeries(data: AppData, endMonth: string, count = 6): MonthSummary[] {
  return getLastMonths(endMonth, count).map((month) => calcMonthSummary(data, month));
}
