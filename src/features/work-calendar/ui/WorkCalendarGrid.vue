<script setup lang="ts">
import { formatDateCell, formatHours } from '@/shared/lib/time';
import type { WorkCalendarDay } from '@/features/work-calendar/model/workCalendar';
import BaseButton from '@/shared/ui/BaseButton.vue';

defineProps<{
  leadingEmpty: number;
  days: WorkCalendarDay[];
}>();

const emit = defineEmits<{
  toggle: [day: WorkCalendarDay];
}>();

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
</script>

<template>
  <div class="calendar-scroll">
    <div class="work-calendar" role="grid" aria-label="Календарь рабочих дней месяца">
      <template v-for="(weekday, index) in weekdays" :key="weekday">
        <div class="work-cal-weekday" :class="{ 'is-weekend': index >= 5 }">{{ weekday }}</div>
      </template>
      <div
        v-for="empty in leadingEmpty"
        :key="`empty-${empty}`"
        class="work-cal-day is-empty"
        aria-hidden="true"
      />
      <BaseButton
        v-for="day in days"
        :key="day.date"
        variant="bare"
        class="work-cal-day"
        :class="{
          'is-working': day.isWorking,
          'is-off': !day.isWorking,
          'is-weekend': day.isWeekend,
        }"
        :data-testid="`calendar-day-${day.date}`"
        :aria-label="`${formatDateCell(day.date)} — ${day.isWorking ? 'рабочий' : 'выходной'}. Нажмите, чтобы изменить`"
        @click="emit('toggle', day)"
      >
        <span class="work-cal-daynum">{{ day.day }}</span>
        <span class="work-cal-status">{{ day.isWorking ? 'Рабочий' : 'Выходной' }}</span>
        <span v-if="day.hoursTotal > 0" class="work-cal-hours">
          {{ formatHours(day.hoursTotal) }}
        </span>
      </BaseButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.calendar-scroll {
  overflow-x: auto;
}

.work-calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
  min-width: 560px;
}

.work-cal-weekday {
  padding: 4px 0 6px;
  text-align: center;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.work-cal-weekday.is-weekend {
  color: var(--primary);
}

button.work-cal-day {
  min-height: 68px;
  padding: 6px 8px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  color: inherit;
  font: inherit;
  text-align: left;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
}

button.work-cal-day :deep(> span) {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  width: 100%;
  height: 100%;
}

button.work-cal-day {
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

button.work-cal-day:hover {
  border-color: var(--primary);
}

button.work-cal-day:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 1px;
}

.work-cal-day.is-empty {
  min-height: 0;
  padding: 0;
  border: 0;
  background: transparent;
}

.work-cal-day.is-off {
  background: var(--bg-muted);
  border-style: dashed;
  color: var(--text-muted);
}

.work-cal-day.is-working {
  background: var(--primary-soft);
  border-color: color-mix(in srgb, var(--primary) 45%, var(--border));
}

.work-cal-daynum {
  font-size: 0.9rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.work-cal-day.is-weekend .work-cal-daynum {
  color: var(--primary);
}

.work-cal-status {
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-muted);
}

.work-cal-day.is-working .work-cal-status {
  color: var(--primary);
}

.work-cal-hours {
  margin-top: auto;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-muted);
  white-space: nowrap;
}
</style>
