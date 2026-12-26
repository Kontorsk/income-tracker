import { describe, expect, it } from 'vitest';
import { sortEntries } from '@/entities/entry';
import type { DayEntry } from '@/entities/entry';

function entry(
  date: string,
  incomes: Array<{ amount: number; hours?: number | null; comment?: string }>,
  expenses: Array<{ amount: number; comment?: string }> = [],
): DayEntry {
  return {
    id: `id-${date}`,
    date,
    incomes: incomes.map((item, index) => ({
      id: `i-${date}-${index}`,
      amount: item.amount,
      hours: item.hours ?? null,
      comment: item.comment ?? '',
    })),
    expenses: expenses.map((item, index) => ({
      id: `e-${date}-${index}`,
      amount: item.amount,
      comment: item.comment ?? '',
    })),
    note: '',
  };
}

const a = entry('2026-12-03', [{ amount: 500, hours: 2, comment: 'Студия' }], [{ amount: 100, comment: 'материалы' }]);
const b = entry('2026-12-05', [{ amount: 1500, hours: null, comment: 'Консультация' }]);
const c = entry('2026-12-07', [], [{ amount: 200, comment: 'транспорт' }]);
const d = entry('2026-12-01', [{ amount: 700, hours: 2, comment: '' }], [{ amount: 50, comment: '' }]);
const entries = [a, b, c, d];

const dates = (list: DayEntry[]) => list.map((item) => item.date);

describe('table sorting', () => {
  it('сортирует по дате в обе стороны', () => {
    expect(dates(sortEntries(entries, 'date', 'asc'))).toEqual([
      '2026-12-01',
      '2026-12-03',
      '2026-12-05',
      '2026-12-07',
    ]);
    expect(dates(sortEntries(entries, 'date', 'desc'))).toEqual([
      '2026-12-07',
      '2026-12-05',
      '2026-12-03',
      '2026-12-01',
    ]);
  });

  it('сортирует доходы по описанию, сумме и ставке, пустые значения в конце', () => {
    expect(dates(sortEntries(entries, 'incomeDescription', 'asc'))).toEqual([
      '2026-12-05',
      '2026-12-03',
      '2026-12-01',
      '2026-12-07',
    ]);
    expect(dates(sortEntries(entries, 'incomeDescription', 'desc'))).toEqual([
      '2026-12-03',
      '2026-12-05',
      '2026-12-01',
      '2026-12-07',
    ]);
    expect(dates(sortEntries(entries, 'incomeAmount', 'asc'))).toEqual([
      '2026-12-07',
      '2026-12-03',
      '2026-12-01',
      '2026-12-05',
    ]);
    expect(dates(sortEntries(entries, 'incomeAmount', 'desc'))).toEqual([
      '2026-12-05',
      '2026-12-01',
      '2026-12-03',
      '2026-12-07',
    ]);
    expect(dates(sortEntries(entries, 'incomeRate', 'asc'))).toEqual([
      '2026-12-03',
      '2026-12-01',
      '2026-12-05',
      '2026-12-07',
    ]);
    expect(dates(sortEntries(entries, 'incomeRate', 'desc'))).toEqual([
      '2026-12-01',
      '2026-12-03',
      '2026-12-05',
      '2026-12-07',
    ]);
  });

  it('сортирует расходы по описанию и сумме', () => {
    expect(dates(sortEntries(entries, 'expenseAmount', 'asc'))).toEqual([
      '2026-12-05',
      '2026-12-01',
      '2026-12-03',
      '2026-12-07',
    ]);
    expect(dates(sortEntries(entries, 'expenseAmount', 'desc'))).toEqual([
      '2026-12-07',
      '2026-12-03',
      '2026-12-01',
      '2026-12-05',
    ]);
    expect(dates(sortEntries(entries, 'expenseDescription', 'asc'))).toEqual([
      '2026-12-03',
      '2026-12-07',
      '2026-12-01',
      '2026-12-05',
    ]);
  });
});
