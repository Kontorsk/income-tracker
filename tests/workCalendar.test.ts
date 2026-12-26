import { describe, expect, it } from 'vitest';
import { buildWorkCalendarMonth } from '@/features/work-calendar/model/workCalendar';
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

describe('work calendar', () => {
  it('считает рабочие дни по наличию часов и помечает остальные выходными', () => {
    const entries = [
      entry('2026-12-03', [{ amount: 1500, hours: 2 }]),
      entry('2026-12-05', [], [{ amount: 300 }]),
      entry('2026-12-06', [{ amount: 500, hours: 1.5 }]),
      entry('2026-12-08', [{ amount: 2068 }]),
      entry('2026-12-31', [{ amount: 100, hours: 0.5 }]),
      entry('2026-11-30', [{ amount: 999, hours: 2 }]),
    ];
    const calendar = buildWorkCalendarMonth('2026-12', entries);
    expect(calendar.leadingEmpty).toBe(1);
    expect(calendar.days).toHaveLength(31);
    expect(calendar.workingDays).toBe(3);
    expect(calendar.offDays).toBe(28);

    const byDay = (day: number) => calendar.days[day - 1]!;
    expect(byDay(3)).toMatchObject({ date: '2026-12-03', isWorking: true, hoursTotal: 2 });
    expect(byDay(5)).toMatchObject({ isWorking: false, isWeekend: true });
    expect(byDay(6)).toMatchObject({ isWorking: true, isWeekend: true, hoursTotal: 1.5 });
    expect(byDay(7)).toMatchObject({ isWorking: false, isWeekend: false });
    expect(byDay(8)).toMatchObject({ isWorking: false, hoursTotal: 0 });
    expect(byDay(31)).toMatchObject({ isWorking: true, hoursTotal: 0.5 });
  });

  it('учитывает ручные переопределения рабочих дней', () => {
    const entries = [entry('2026-12-03', [{ amount: 1500, hours: 2 }])];
    const calendar = buildWorkCalendarMonth('2026-12', entries, {
      '2026-12-03': false,
      '2026-12-04': true,
    });
    expect(calendar.workingDays).toBe(1);
    expect(calendar.offDays).toBe(30);
    expect(calendar.days[2]).toMatchObject({ date: '2026-12-03', isWorking: false, isBaseWorking: true });
    expect(calendar.days[3]).toMatchObject({
      date: '2026-12-04',
      isWorking: true,
      isBaseWorking: false,
      hoursTotal: 0,
    });
  });

  it('возвращает пустой календарь для некорректного месяца', () => {
    const calendar = buildWorkCalendarMonth('bad', []);
    expect(calendar.days).toEqual([]);
    expect(calendar.workingDays).toBe(0);
  });
});
