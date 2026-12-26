import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createEmptyData, type AppData } from '@/entities/entry';
import {
  isValidAppData,
  loadFromStorage,
  parseBackup,
  saveToStorage,
  serializeBackup,
  STORAGE_KEY,
} from '@/entities/entry';

function fixture(): AppData {
  const data = createEmptyData();
  data.entries.push({
    id: 'entry-1',
    date: '2026-12-03',
    incomes: [
      { id: 'inc-1', amount: 1895.48, hours: 3.25, comment: 'Студия' },
      { id: 'inc-2', amount: 500, hours: null, comment: 'Консультация' },
    ],
    expenses: [{ id: 'exp-1', amount: 300, comment: 'материалы' }],
    note: 'тест',
  });
  data.settings.theme = 'dark';
  return data;
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

describe('storage', () => {
  it('сохраняет и загружает данные v4 из localStorage', () => {
    const data = fixture();
    saveToStorage(data);
    expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy();
    expect(loadFromStorage()).toEqual(data);
  });

  it('возвращает пустое состояние при отсутствии, повреждённом JSON или неверной структуре', () => {
    expect(loadFromStorage()).toEqual(createEmptyData());
    localStorage.setItem(STORAGE_KEY, '{broken');
    expect(loadFromStorage()).toEqual(createEmptyData());
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 4, entries: [] }));
    expect(loadFromStorage()).toEqual(createEmptyData());
    expect(isValidAppData({ version: 4 })).toBe(false);
  });

  it('отклоняет дубликаты дат, нулевые суммы и неверные часы', () => {
    const duplicateDate = fixture();
    duplicateDate.entries.push({ ...duplicateDate.entries[0]!, id: 'entry-2' });
    expect(isValidAppData(duplicateDate)).toBe(false);

    const zeroExpense = fixture();
    zeroExpense.entries[0]!.expenses[0]!.amount = 0;
    expect(isValidAppData(zeroExpense)).toBe(false);

    const badHours = fixture();
    badHours.entries[0]!.incomes[0]!.hours = 0;
    expect(isValidAppData(badHours)).toBe(false);

    const badComment = fixture();
    (badComment.entries[0]!.incomes[0] as unknown as { comment: unknown }).comment = 42;
    expect(isValidAppData(badComment)).toBe(false);

    const longComment = fixture();
    longComment.entries[0]!.incomes[0]!.comment = 'x'.repeat(101);
    expect(isValidAppData(longComment)).toBe(false);

    const hugeAmount = fixture();
    hugeAmount.entries[0]!.incomes[0]!.amount = 10_000_000;
    expect(isValidAppData(hugeAmount)).toBe(false);

    const maxAmount = fixture();
    maxAmount.entries[0]!.incomes[0]!.amount = 9_999_999.99;
    expect(isValidAppData(maxAmount)).toBe(true);

    const hugeHours = fixture();
    hugeHours.entries[0]!.incomes[0]!.hours = 1000;
    expect(isValidAppData(hugeHours)).toBe(false);

    const maxMonthHours = fixture();
    maxMonthHours.entries[0]!.incomes[0]!.hours = 744;
    expect(isValidAppData(maxMonthHours)).toBe(true);

    const overMonthHours = fixture();
    overMonthHours.entries[0]!.incomes[0]!.hours = 700;
    overMonthHours.entries[0]!.incomes[1]!.hours = 45;
    expect(isValidAppData(overMonthHours)).toBe(false);

    const februaryOverLimit = fixture();
    februaryOverLimit.entries[0]!.date = '2026-02-10';
    februaryOverLimit.entries[0]!.incomes[0]!.hours = 673;
    expect(isValidAppData(februaryOverLimit)).toBe(false);

    const goodOverrides = fixture();
    goodOverrides.settings.calendarOverrides = { '2026-12-03': false, '2026-12-04': true };
    expect(isValidAppData(goodOverrides)).toBe(true);

    const badOverride = fixture();
    badOverride.settings.calendarOverrides = { 'not-a-date': true };
    expect(isValidAppData(badOverride)).toBe(false);

    const badOverrideValue = fixture();
    badOverrideValue.settings.calendarOverrides = { '2026-12-03': 'yes' as unknown as boolean };
    expect(isValidAppData(badOverrideValue)).toBe(false);
  });

  it('загружает старые данные без calendarOverrides в настройках', () => {
    const legacy = fixture();
    delete legacy.settings.calendarOverrides;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
    const loaded = loadFromStorage();
    expect(loaded.entries).toEqual(legacy.entries);
    expect(loaded.settings.theme).toBe('dark');
    expect(loaded.settings.calendarOverrides).toBeUndefined();
  });

  it('сериализует и парсит резервную копию', () => {
    const data = fixture();
    const parsed = parseBackup(serializeBackup(data));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.data).toEqual(data);
  });

  it('отклоняет некорректный JSON и неверную структуру бэкапа', () => {
    expect(parseBackup('not json')).toMatchObject({ ok: false });
    expect(parseBackup('{"version":4}')).toMatchObject({ ok: false });
  });
});
