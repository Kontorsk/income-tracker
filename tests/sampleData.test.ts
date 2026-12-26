import { describe, expect, it } from 'vitest';
import sampleJson from '../examples/sample-data.json';
import { calcMonthSummary, isValidAppData } from '@/entities/entry';

const sample: unknown = sampleJson;

describe('sample data', () => {
  it('соответствует схеме AppData v4', () => {
    expect(isValidAppData(sample)).toBe(true);
  });

  it('даёт ожидаемую сводку за декабрь', () => {
    if (!isValidAppData(sample)) throw new Error('Некорректный пример данных');
    const summary = calcMonthSummary(sample, '2026-12');
    expect(summary.incomeTotal).toBe(61000);
    expect(summary.expenseTotal).toBe(3300);
    expect(summary.net).toBe(57700);
    expect(summary.hoursTotal).toBe(13);
    expect(summary.grossHourly).toBe(4692.31);
    expect(summary.netHourly).toBe(4438.46);
  });
});
