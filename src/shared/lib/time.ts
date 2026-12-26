import { addMonths, format, isValid, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function isValidDateString(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const date = parseISO(value);
  return isValid(date) && format(date, 'yyyy-MM-dd') === value;
}

export function isValidMonthString(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function listMonthsBetween(from: string, to: string): string[] {
  if (!isValidMonthString(from) || !isValidMonthString(to) || from > to) return [];
  const end = parseISO(`${to}-01`);
  const months: string[] = [];
  let cursor = parseISO(`${from}-01`);
  while (cursor <= end) {
    months.push(format(cursor, 'yyyy-MM'));
    cursor = addMonths(cursor, 1);
  }
  return months;
}

export function shiftMonth(month: string, delta: number): string {
  return format(addMonths(parseISO(`${month}-01`), delta), 'yyyy-MM');
}

export function todayIso(now: Date = new Date()): string {
  return format(now, 'yyyy-MM-dd');
}

export function formatWeekdayShort(dateIso: string): string {
  const date = parseISO(dateIso);
  if (!isValid(date)) return '';
  const raw = format(date, 'EEEEEE', { locale: ru });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatDateCell(dateIso: string): string {
  const date = parseISO(dateIso);
  return isValid(date) ? format(date, 'dd.MM.yyyy') : dateIso;
}

export function formatMonthTitle(month: string): string {
  const date = parseISO(`${month}-01`);
  if (!isValid(date)) return month;
  const raw = format(date, 'LLLL yyyy', { locale: ru });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
    .format(amount)
    .replace(/\u00A0/g, ' ');
}

export function formatRate(rate: number | null): string {
  return rate === null ? '—' : `${formatMoney(rate)}/ч`;
}

export function formatHours(hours: number): string {
  const rounded = round2(hours);
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(2).replace('.', ',')} ч`;
}

export function formatHoursOrDash(hours: number): string {
  return hours > 0 ? formatHours(hours) : '—';
}

export function formatMoneyCompact(amount: number): string {
  return `${new Intl.NumberFormat('ru-RU', {
    notation: 'compact',
    maximumFractionDigits: 1,
  })
    .format(amount)
    .replace(/\u00A0/g, ' ')} ₽`;
}

export function parseNumberInput(value: string): number | null {
  const normalized = value.trim().replace(/\s/g, '').replace(',', '.');
  if (normalized === '') return 0;
  const numeric = Number(normalized);
  return Number.isFinite(numeric) ? round2(numeric) : null;
}

export function formatNumberInput(value: number): string {
  if (!value) return '';
  return String(round2(value)).replace('.', ',');
}
