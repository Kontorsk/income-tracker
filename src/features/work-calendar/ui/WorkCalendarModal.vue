<script setup lang="ts">
import { computed, ref } from 'vue';
import { shiftMonth as moveMonth } from '@/shared/lib/time';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import type { DayEntry } from '@/entities/entry';
import { formatMonthTitle } from '@/shared/lib/time';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseIconButton from '@/shared/ui/BaseIconButton.vue';
import BaseModal from '@/shared/ui/BaseModal.vue';
import {
  buildWorkCalendarMonth,
  type WorkCalendarDay,
} from '@/features/work-calendar/model/workCalendar';
import WorkCalendarGrid from '@/features/work-calendar/ui/WorkCalendarGrid.vue';

const props = withDefaults(
  defineProps<{
    month: string;
    entries: DayEntry[];
    overrides?: Record<string, boolean>;
  }>(),
  { overrides: () => ({}) },
);

const emit = defineEmits<{
  close: [];
  save: [overrides: Record<string, boolean>];
}>();

const currentMonth = ref(props.month);
const draftOverrides = ref<Record<string, boolean>>({ ...props.overrides });

const calendar = computed(() =>
  buildWorkCalendarMonth(currentMonth.value, props.entries, draftOverrides.value),
);

const hasChanges = computed(() => {
  const base = props.overrides;
  const draft = draftOverrides.value;
  const keys = new Set([...Object.keys(base), ...Object.keys(draft)]);
  for (const key of keys) {
    const inBase = Object.prototype.hasOwnProperty.call(base, key);
    const inDraft = Object.prototype.hasOwnProperty.call(draft, key);
    if (inBase !== inDraft || base[key] !== draft[key]) return true;
  }
  return false;
});

function shiftMonth(delta: number): void {
  currentMonth.value = moveMonth(currentMonth.value, delta);
}

function toggleDay(day: WorkCalendarDay): void {
  const nextWorking = !day.isWorking;
  if (nextWorking === day.isBaseWorking) {
    delete draftOverrides.value[day.date];
  } else {
    draftOverrides.value[day.date] = nextWorking;
  }
}

function saveChanges(): void {
  emit('save', { ...draftOverrides.value });
}
</script>

<template>
  <BaseModal
    :model-value="true"
    title="Календарь рабочих дней"
    width="760px"
    @close="emit('close')"
  >
    <div data-testid="work-calendar">
      <div class="calendar-modal-nav">
        <BaseIconButton label="Предыдущий месяц" data-testid="calendar-prev" @click="shiftMonth(-1)">
          <ChevronLeft :size="18" />
        </BaseIconButton>
        <div class="calendar-modal-title">{{ formatMonthTitle(currentMonth) }}</div>
        <BaseIconButton label="Следующий месяц" data-testid="calendar-next" @click="shiftMonth(1)">
          <ChevronRight :size="18" />
        </BaseIconButton>
      </div>

      <div class="calendar-modal-stats" data-testid="calendar-stats">
        <span class="calendar-legend">
          <span class="legend-dot is-working" aria-hidden="true" />
          Рабочих дней: <strong>{{ calendar.workingDays }}</strong>
        </span>
        <span class="calendar-legend">
          <span class="legend-dot is-off" aria-hidden="true" />
          Выходных: <strong>{{ calendar.offDays }}</strong>
        </span>
      </div>

      <WorkCalendarGrid
        :leading-empty="calendar.leadingEmpty"
        :days="calendar.days"
        @toggle="toggleDay"
      />

      <div class="calendar-modal-foot">
        <span class="spacer" />
        <BaseButton
          v-if="hasChanges"
          size="small"
          data-testid="calendar-save"
          @click="saveChanges"
        >
          Сохранить изменения
        </BaseButton>
        <BaseButton variant="secondary" size="small" @click="emit('close')">Закрыть</BaseButton>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped lang="scss">
.calendar-modal-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 12px;
}

.calendar-modal-title {
  min-width: 190px;
  text-align: center;
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-transform: capitalize;
}

.calendar-modal-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 18px;
  margin-bottom: 14px;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.calendar-legend {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.calendar-legend strong {
  color: var(--text);
}

.legend-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 999px;
}

.legend-dot.is-working {
  background: var(--primary);
}

.legend-dot.is-off {
  background: var(--text-muted);
  opacity: 0.5;
}

.calendar-modal-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.spacer {
  flex: 1;
}
</style>
