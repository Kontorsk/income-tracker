import type { ThemeMode } from '@/shared/lib/theme';

export type { ThemeMode };

export interface IncomeItem {
  id: string;
  amount: number;
  hours: number | null;
  comment: string;
}

export interface ExpenseItem {
  id: string;
  amount: number;
  comment: string;
}

export interface DayEntry {
  id: string;
  date: string;
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  note: string;
}

export interface Settings {
  theme: ThemeMode;
  calendarOverrides?: Record<string, boolean>;
}

export interface AppData {
  version: 4;
  entries: DayEntry[];
  settings: Settings;
}

export const APP_DATA_VERSION = 4 as const;

export function defaultSettings(): Settings {
  return { theme: 'system', calendarOverrides: {} };
}

export function createEmptyData(): AppData {
  return {
    version: APP_DATA_VERSION,
    entries: [],
    settings: defaultSettings(),
  };
}
