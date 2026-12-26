import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { format } from 'date-fns';
import type { AppData, DayEntry, ExpenseItem, IncomeItem, ThemeMode } from './types';
import { createEmptyData } from './types';
import {
  buildSummarySeries,
  calcMonthSummary,
  entriesForMonth,
  findEntryByDate,
} from './income';
import { MAX_AMOUNT, MAX_COMMENT_LENGTH, maxHoursForDate } from './limits';
import { isValidDateString, round2, shiftMonth } from '@/shared/lib/time';
import {
  loadFromStorage,
  parseBackup,
  saveToStorage,
  serializeBackup,
  type BackupParseResult,
} from './persistence';

function makeId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface IncomeInput {
  id?: string;
  amount: number;
  hours?: number | null;
  comment?: string;
}

export interface ExpenseInput {
  id?: string;
  amount: number;
  comment: string;
}

export interface EntryInput {
  date: string;
  incomes: IncomeInput[];
  expenses: ExpenseInput[];
  note?: string;
}

interface NormalizedEntryInput {
  date: string;
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  note: string;
}

function normalizeInput(input: EntryInput): NormalizedEntryInput {
  if (!isValidDateString(input.date)) {
    throw new Error('Укажите корректную дату');
  }

  const maxHours = maxHoursForDate(input.date);
  let totalHours = 0;
  const incomes: IncomeItem[] = [];
  for (const raw of input.incomes) {
    const comment = (raw.comment ?? '').trim();
    const hoursRaw = raw.hours ?? null;
    const isEmptyRow =
      comment === '' &&
      (!Number.isFinite(raw.amount) || raw.amount === 0) &&
      (hoursRaw === null || hoursRaw === 0);
    if (isEmptyRow) continue;

    if (comment.length > MAX_COMMENT_LENGTH) {
      throw new Error('Описание дохода слишком длинное');
    }
    if (!Number.isFinite(raw.amount) || raw.amount < 0) {
      throw new Error('Некорректная сумма дохода');
    }
    if (raw.amount === 0) {
      throw new Error('Укажите сумму дохода');
    }
    if (raw.amount > MAX_AMOUNT) {
      throw new Error('Сумма дохода слишком большая');
    }
    if (hoursRaw !== null && (!Number.isFinite(hoursRaw) || hoursRaw < 0)) {
      throw new Error('Некорректные часы');
    }
    if (hoursRaw !== null && hoursRaw > maxHours) {
      throw new Error('Слишком много часов');
    }
    if (hoursRaw !== null && totalHours + hoursRaw > maxHours) {
      throw new Error('Слишком много часов');
    }
    if (hoursRaw !== null && hoursRaw > 0) totalHours += round2(hoursRaw);
    incomes.push({
      id: raw.id ?? makeId(),
      amount: round2(raw.amount),
      hours: hoursRaw !== null && hoursRaw > 0 ? round2(hoursRaw) : null,
      comment,
    });
  }

  const expenses: ExpenseItem[] = [];
  for (const raw of input.expenses) {
    const comment = raw.comment.trim();
    if (!Number.isFinite(raw.amount) || raw.amount < 0) {
      throw new Error('Некорректная сумма расхода');
    }
    if (raw.amount === 0 && comment === '') continue;
    if (comment.length > MAX_COMMENT_LENGTH) {
      throw new Error('Описание расхода слишком длинное');
    }
    if (raw.amount === 0) {
      throw new Error('Укажите сумму расхода');
    }
    if (raw.amount > MAX_AMOUNT) {
      throw new Error('Сумма расхода слишком большая');
    }
    expenses.push({
      id: raw.id ?? makeId(),
      amount: round2(raw.amount),
      comment,
    });
  }

  if (incomes.length === 0 && expenses.length === 0) {
    throw new Error('Добавьте хотя бы один доход или расход с суммой');
  }

  return {
    date: input.date,
    incomes,
    expenses,
    note: (input.note ?? '').trim(),
  };
}

export const useIncomeStore = defineStore('income', () => {
  const data = ref<AppData>(loadFromStorage());
  const selectedMonth = ref<string>(format(new Date(), 'yyyy-MM'));

  const entries = computed(() => data.value.entries);
  const settings = computed(() => data.value.settings);
  const calendarOverrides = computed(() => data.value.settings.calendarOverrides ?? {});
  const monthEntries = computed(() => entriesForMonth(data.value.entries, selectedMonth.value));
  const monthSummary = computed(() => calcMonthSummary(data.value, selectedMonth.value));
  const summarySeries = computed(() => buildSummarySeries(data.value, selectedMonth.value, 6));

  function persist(): void {
    saveToStorage(data.value);
  }

  function setMonth(month: string): void {
    selectedMonth.value = month;
  }

  function prevMonth(): void {
    selectedMonth.value = shiftMonth(selectedMonth.value, -1);
  }

  function nextMonth(): void {
    selectedMonth.value = shiftMonth(selectedMonth.value, 1);
  }

  function goToday(): void {
    selectedMonth.value = format(new Date(), 'yyyy-MM');
  }

  function saveEntry(input: EntryInput, existingId?: string): DayEntry {
    const normalized = normalizeInput(input);

    if (existingId) {
      const existing = data.value.entries.find((entry) => entry.id === existingId);
      if (!existing) throw new Error('Запись не найдена');
      const duplicate = findEntryByDate(data.value.entries, normalized.date);
      if (duplicate && duplicate.id !== existingId) {
        throw new Error('На эту дату уже есть запись');
      }
      existing.date = normalized.date;
      existing.incomes = normalized.incomes;
      existing.expenses = normalized.expenses;
      existing.note = normalized.note;
      persist();
      return existing;
    }

    if (findEntryByDate(data.value.entries, normalized.date)) {
      throw new Error('На эту дату уже есть запись');
    }

    const entry: DayEntry = {
      id: makeId(),
      ...normalized,
    };
    data.value.entries.push(entry);
    persist();
    return entry;
  }

  function deleteEntry(id: string): boolean {
    const before = data.value.entries.length;
    data.value.entries = data.value.entries.filter((entry) => entry.id !== id);
    persist();
    return data.value.entries.length !== before;
  }

  function setTheme(theme: ThemeMode): void {
    data.value.settings.theme = theme;
    persist();
  }

  function setCalendarOverrides(overrides: Record<string, boolean>): void {
    data.value.settings.calendarOverrides = { ...overrides };
    persist();
  }

  function exportBackup(): string {
    return serializeBackup(data.value);
  }

  function importBackup(text: string): BackupParseResult {
    const result = parseBackup(text);
    if (result.ok) {
      data.value = result.data;
      persist();
    }
    return result;
  }

  function resetAll(): void {
    data.value = createEmptyData();
    selectedMonth.value = format(new Date(), 'yyyy-MM');
    persist();
  }

  return {
    data,
    selectedMonth,
    entries,
    settings,
    calendarOverrides,
    monthEntries,
    monthSummary,
    summarySeries,
    setMonth,
    prevMonth,
    nextMonth,
    goToday,
    saveEntry,
    deleteEntry,
    setTheme,
    setCalendarOverrides,
    exportBackup,
    importBackup,
    resetAll,
  };
});
