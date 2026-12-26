import type { DayEntry } from './types';
import { getLastMonths } from './income';
import { uniqueSuggestions } from '@/shared/lib/suggestions';

export type SuggestionKind = 'income' | 'expense';

export function collectRecentSuggestions(
  entries: DayEntry[],
  month: string,
  kind: SuggestionKind,
  monthsCount = 2,
): string[] {
  const months = new Set(getLastMonths(month, monthsCount));
  const comments = entries
    .filter((entry) => months.has(entry.date.slice(0, 7)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .flatMap((entry) =>
      kind === 'income'
        ? entry.incomes.map((item) => item.comment)
        : entry.expenses.map((item) => item.comment),
    );
  return uniqueSuggestions(comments);
}
