import type { DayEntry } from './types';

export function formatExpenseDetails(entry: DayEntry): string {
  return entry.expenses
    .map((item) => item.comment.trim())
    .filter((comment) => comment.length > 0)
    .join(', ');
}
