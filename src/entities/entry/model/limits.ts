export const MAX_COMMENT_LENGTH = 100;
export const MAX_AMOUNT = 9_999_999.99;
export const MAX_AMOUNT_INPUT_LENGTH = 12;
export const MAX_HOURS_INPUT_LENGTH = 8;

export function daysInMonth(month: string): number {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return 0;
  const year = Number(match[1]);
  const monthNumber = Number(match[2]);
  if (!Number.isInteger(year) || monthNumber < 1 || monthNumber > 12) return 0;
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}

export function maxHoursForMonth(month: string): number {
  return daysInMonth(month) * 24;
}

export function maxHoursForDate(dateIso: string): number {
  return maxHoursForMonth(dateIso.slice(0, 7));
}
