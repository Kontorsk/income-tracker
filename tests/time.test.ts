import { describe, expect, it } from 'vitest';
import {
  formatDateCell,
  formatWeekdayShort,
  listMonthsBetween,
  shiftMonth,
} from '@/shared/lib/time';

describe('time formatting', () => {
  it('форматирует дату и краткий день недели по-русски', () => {
    expect(formatDateCell('2026-12-03')).toBe('03.12.2026');
    expect(formatWeekdayShort('2026-12-03')).toBe('Чт');
    expect(formatWeekdayShort('2026-12-07')).toBe('Пн');
    expect(formatWeekdayShort('2026-12-13')).toBe('Вс');
    expect(formatWeekdayShort('bad')).toBe('');
  });

  it('строит диапазон месяцев и сдвигает месяц', () => {
    expect(listMonthsBetween('2026-11', '2027-02')).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
      '2027-02',
    ]);
    expect(listMonthsBetween('2026-12', '2026-11')).toEqual([]);
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
});
