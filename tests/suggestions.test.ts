import { describe, expect, it } from 'vitest';
import { collectRecentSuggestions, type DayEntry } from '@/entities/entry';

function entry(date: string, incomeComments: string[], expenseComments: string[] = []): DayEntry {
  return {
    id: `id-${date}`,
    date,
    incomes: incomeComments.map((comment, index) => ({
      id: `i-${date}-${index}`,
      amount: 100,
      hours: null,
      comment,
    })),
    expenses: expenseComments.map((comment, index) => ({
      id: `e-${date}-${index}`,
      amount: 50,
      comment,
    })),
    note: '',
  };
}

const entries = [
  entry('2026-09-10', ['Старый'], ['старая статья']),
  entry('2026-11-02', ['Студия', 'Консультация'], ['материалы']),
  entry('2026-11-20', ['студия'], ['Материалы', 'транспорт']),
  entry('2026-12-03', ['Орбита'], ['транспорт']),
  entry('2027-01-05', ['Будущее']),
];

describe('recent suggestions', () => {
  it('берёт описания доходов только из текущего и прошлого месяца', () => {
    expect(collectRecentSuggestions(entries, '2026-12', 'income')).toEqual([
      'Орбита',
      'студия',
      'Консультация',
    ]);
  });

  it('учитывает соседние месяцы при смене отчётного месяца', () => {
    expect(collectRecentSuggestions(entries, '2027-01', 'income')).toEqual([
      'Будущее',
      'Орбита',
    ]);
    expect(collectRecentSuggestions(entries, '2026-10', 'income')).toEqual(['Старый']);
  });

  it('отдельно собирает подсказки расходов и убирает дубли', () => {
    expect(collectRecentSuggestions(entries, '2026-12', 'expense')).toEqual(['транспорт', 'Материалы']);
  });
});
