import {
  APP_DATA_VERSION,
  createEmptyData,
  type AppData,
  type DayEntry,
  type ExpenseItem,
  type IncomeItem,
  type Settings,
  type ThemeMode,
} from './types';
import { MAX_AMOUNT, MAX_COMMENT_LENGTH, maxHoursForDate } from './limits';
import { isValidDateString } from '@/shared/lib/time';

export const STORAGE_KEY = 'income-tracker:v4';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidPositive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isValidAmount(value: unknown): value is number {
  return isValidPositive(value) && value <= MAX_AMOUNT;
}

function isValidHours(value: unknown, maxHours: number): value is number | null {
  return value === null || (isValidPositive(value) && value <= maxHours);
}

function isValidComment(value: unknown): value is string {
  return typeof value === 'string' && value.length <= MAX_COMMENT_LENGTH;
}

function isValidIncome(value: unknown, maxHours: number): value is IncomeItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    isValidAmount(value.amount) &&
    isValidHours(value.hours, maxHours) &&
    isValidComment(value.comment)
  );
}

function isValidExpense(value: unknown): value is ExpenseItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    isValidAmount(value.amount) &&
    isValidComment(value.comment)
  );
}

function isValidEntry(value: unknown): value is DayEntry {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || value.id.length === 0) return false;
  if (typeof value.date !== 'string' || !isValidDateString(value.date)) return false;
  const maxHours = maxHoursForDate(value.date);
  if (!Array.isArray(value.incomes) || !value.incomes.every((item) => isValidIncome(item, maxHours))) {
    return false;
  }
  const totalHours = value.incomes.reduce(
    (sum, item) => sum + ((item as IncomeItem).hours ?? 0),
    0,
  );
  if (totalHours > maxHours) return false;
  if (!Array.isArray(value.expenses) || !value.expenses.every(isValidExpense)) return false;
  if (typeof value.note !== 'string') return false;
  return true;
}

function isValidSettings(value: unknown): value is Settings {
  if (!isRecord(value)) return false;
  const themes: ThemeMode[] = ['system', 'light', 'dark'];
  if (typeof value.theme !== 'string' || !themes.includes(value.theme as ThemeMode)) return false;
  if (value.calendarOverrides === undefined) return true;
  if (!isRecord(value.calendarOverrides)) return false;
  return Object.entries(value.calendarOverrides).every(
    ([date, enabled]) => isValidDateString(date) && typeof enabled === 'boolean',
  );
}

export function isValidAppData(value: unknown): value is AppData {
  if (!isRecord(value)) return false;
  if (value.version !== APP_DATA_VERSION) return false;
  if (!Array.isArray(value.entries) || !value.entries.every(isValidEntry)) return false;
  const dates = new Set(value.entries.map((entry) => (entry as DayEntry).date));
  if (dates.size !== value.entries.length) return false;
  return isValidSettings(value.settings);
}

export function loadFromStorage(
  storage: Pick<Storage, 'getItem'> = window.localStorage,
): AppData {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyData();
    const parsed: unknown = JSON.parse(raw);
    if (!isValidAppData(parsed)) {
      console.warn('Повреждённые данные в localStorage — используется пустое состояние');
      return createEmptyData();
    }
    return parsed;
  } catch {
    console.warn('Не удалось прочитать localStorage — используется пустое состояние');
    return createEmptyData();
  }
}

export function saveToStorage(
  data: AppData,
  storage: Pick<Storage, 'setItem'> = window.localStorage,
): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Не удалось сохранить данные в localStorage', error);
  }
}

export function serializeBackup(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

export type BackupParseResult =
  | { ok: true; data: AppData }
  | { ok: false; error: string };

export function parseBackup(text: string): BackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Файл не является корректным JSON' };
  }
  if (!isValidAppData(parsed)) {
    return { ok: false, error: 'Неверная структура резервной копии' };
  }
  return { ok: true, data: parsed };
}
