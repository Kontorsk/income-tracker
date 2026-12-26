import {
  entryExpenseTotal,
  entryGrossHourly,
  entryHoursTotal,
  entryIncomeTotal,
} from './income';
import type { DayEntry } from './types';

export type SortKey =
  | 'date'
  | 'incomeDescription'
  | 'incomeAmount'
  | 'incomeHours'
  | 'incomeRate'
  | 'expenseDescription'
  | 'expenseAmount';

export type SortDirection = 'asc' | 'desc';

function commentsText(comments: string[]): string | null {
  const text = comments
    .map((comment) => comment.trim())
    .filter((comment) => comment.length > 0)
    .join(', ')
    .toLowerCase();
  return text.length > 0 ? text : null;
}

function incomeDescription(entry: DayEntry): string | null {
  return commentsText(entry.incomes.map((item) => item.comment));
}

function expenseDescription(entry: DayEntry): string | null {
  return commentsText(entry.expenses.map((item) => item.comment));
}

function sortValue(entry: DayEntry, key: SortKey): string | number | null {
  switch (key) {
    case 'date':
      return entry.date;
    case 'incomeDescription':
      return incomeDescription(entry);
    case 'incomeAmount':
      return entryIncomeTotal(entry);
    case 'incomeHours':
      return entryHoursTotal(entry);
    case 'incomeRate':
      return entryGrossHourly(entry);
    case 'expenseDescription':
      return expenseDescription(entry);
    case 'expenseAmount':
      return entryExpenseTotal(entry);
  }
}

export function sortEntries(
  entries: DayEntry[],
  key: SortKey,
  direction: SortDirection,
): DayEntry[] {
  const dir = direction === 'asc' ? 1 : -1;
  return [...entries].sort((a, b) => {
    const av = sortValue(a, key);
    const bv = sortValue(b, key);
    if (av === null && bv === null) {
      return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
    }
    if (av === null) return 1;
    if (bv === null) return -1;
    const base =
      typeof av === 'string' && typeof bv === 'string'
        ? av.localeCompare(bv, 'ru')
        : Number(av) - Number(bv);
    if (base !== 0) return base * dir;
    return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
  });
}
