import { getDay, getDaysInMonth, isValid, parseISO } from 'date-fns';
import { entryHoursTotal } from '@/entities/entry';
import type { DayEntry } from '@/entities/entry';

export interface WorkCalendarDay {
  date: string;
  day: number;
  isWorking: boolean;
  isBaseWorking: boolean;
  isWeekend: boolean;
  hoursTotal: number;
}

export interface WorkCalendarMonth {
  month: string;
  leadingEmpty: number;
  days: WorkCalendarDay[];
  workingDays: number;
  offDays: number;
}

export function buildWorkCalendarMonth(
  month: string,
  entries: DayEntry[],
  overrides: Record<string, boolean> = {},
): WorkCalendarMonth {
  const start = parseISO(`${month}-01`);
  if (!isValid(start)) {
    return { month, leadingEmpty: 0, days: [], workingDays: 0, offDays: 0 };
  }
  const daysInMonth = getDaysInMonth(start);
  const leadingEmpty = (getDay(start) + 6) % 7;
  const byDate = new Map(entries.map((entry) => [entry.date, entry]));
  const days: WorkCalendarDay[] = [];
  let workingDays = 0;

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${month}-${String(day).padStart(2, '0')}`;
    const entry = byDate.get(date);
    const hoursTotal = entry ? entryHoursTotal(entry) : 0;
    const isBaseWorking = hoursTotal > 0;
    const override = overrides[date];
    const isWorking = typeof override === 'boolean' ? override : isBaseWorking;
    if (isWorking) workingDays += 1;
    days.push({
      date,
      day,
      isWorking,
      isBaseWorking,
      isWeekend: ((leadingEmpty + day - 1) % 7) >= 5,
      hoursTotal,
    });
  }

  return {
    month,
    leadingEmpty,
    days,
    workingDays,
    offDays: daysInMonth - workingDays,
  };
}
