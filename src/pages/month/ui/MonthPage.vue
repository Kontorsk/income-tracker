<script setup lang="ts">
import { computed, ref } from 'vue';
import { CalendarDays, Plus, Wallet } from 'lucide-vue-next';
import { collectRecentSuggestions } from '@/entities/entry';
import { useIncomeStore } from '@/entities/entry';
import type { DayEntry } from '@/entities/entry';
import { EntryFormModal, type EntryFormSavePayload } from '@/features/entry-form';
import { WorkCalendarModal } from '@/features/work-calendar';
import { formatHours, formatMoney, formatRate, todayIso } from '@/shared/lib/time';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseEmptyState from '@/shared/ui/BaseEmptyState.vue';
import BasePage from '@/shared/ui/BasePage.vue';
import BaseStatCard from '@/shared/ui/BaseStatCard.vue';
import BaseStatsGrid from '@/shared/ui/BaseStatsGrid.vue';
import MonthNav from '@/widgets/month-nav/ui/MonthNav.vue';
import MonthTable from '@/widgets/month-table/ui/MonthTable.vue';

const store = useIncomeStore();

const incomeSuggestions = computed(() =>
  collectRecentSuggestions(store.entries, store.selectedMonth, 'income'),
);

const expenseSuggestions = computed(() =>
  collectRecentSuggestions(store.entries, store.selectedMonth, 'expense'),
);

const showForm = ref(false);
const showCalendar = ref(false);
const editingEntry = ref<DayEntry | null>(null);
const formDate = ref(todayIso());
const formKey = ref(0);
const formError = ref('');

function openNew(): void {
  formError.value = '';
  editingEntry.value = null;
  formDate.value = todayIso();
  formKey.value += 1;
  showForm.value = true;
}

function openEdit(entry: DayEntry): void {
  formError.value = '';
  editingEntry.value = entry;
  formDate.value = entry.date;
  formKey.value += 1;
  showForm.value = true;
}

function onSave(payload: EntryFormSavePayload): void {
  try {
    const saved = store.saveEntry(payload, payload.id);
    store.setMonth(saved.date.slice(0, 7));
    showForm.value = false;
    formError.value = '';
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Не удалось сохранить запись';
  }
}

function onDelete(id: string): void {
  store.deleteEntry(id);
  showForm.value = false;
}

function onSaveCalendar(overrides: Record<string, boolean>): void {
  store.setCalendarOverrides(overrides);
}
</script>

<template>
  <BasePage>
    <div class="page-head">
      <MonthNav today-label="Текущий период" />
      <div class="page-actions">
        <BaseButton
          variant="secondary"
          data-testid="open-calendar"
          @click="showCalendar = true"
        >
          <CalendarDays :size="17" /> Календарь рабочих дней
        </BaseButton>
        <BaseButton data-testid="open-entry" @click="openNew">
          <Plus :size="17" /> Добавить запись
        </BaseButton>
      </div>
    </div>

    <BaseStatsGrid>
      <BaseStatCard label="Доход" :value="formatMoney(store.monthSummary.incomeTotal)" />
      <BaseStatCard label="Расход" :value="formatMoney(store.monthSummary.expenseTotal)" />
      <BaseStatCard label="Чистый доход" :value="formatMoney(store.monthSummary.net)" accent />
      <BaseStatCard label="Часы" :value="formatHours(store.monthSummary.hoursTotal)" />
      <BaseStatCard
        label="Средний ₽/ч"
        :value="formatRate(store.monthSummary.grossHourly ?? 0)"
      />
      <BaseStatCard
        label="Чистый ₽/ч"
        :value="formatRate(store.monthSummary.netHourly ?? 0)"
      />
    </BaseStatsGrid>

    <section class="table-card">
      <BaseEmptyState
        v-if="store.monthEntries.length === 0"
        title="За этот месяц записей пока нет"
        description="Добавь рабочий день: доходы (сумма и необязательные часы), расходы с описанием — итоги и ставки посчитаются сами."
      >
        <template #icon><Wallet :size="26" /></template>
        <BaseButton data-testid="open-entry-empty" @click="openNew">
          <Plus :size="17" /> Добавить первую запись
        </BaseButton>
      </BaseEmptyState>
      <MonthTable v-else :entries="store.monthEntries" @edit="openEdit" />
    </section>

    <EntryFormModal
      v-if="showForm"
      :key="formKey"
      :entry="editingEntry"
      :default-date="formDate"
      :income-suggestions="incomeSuggestions"
      :expense-suggestions="expenseSuggestions"
      :external-error="formError"
      @save="onSave"
      @delete="onDelete"
      @close="showForm = false"
    />

    <WorkCalendarModal
      v-if="showCalendar"
      :month="store.selectedMonth"
      :entries="store.entries"
      :overrides="store.calendarOverrides"
      @save="onSaveCalendar"
      @close="showCalendar = false"
    />
  </BasePage>
</template>

<style scoped lang="scss">
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.page-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.table-card {
  position: relative;
  flex: 0 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
}

.table-card :deep(.empty-state) {
  flex: 1;
  justify-content: center;
}

@media (max-width: 680px) {
  .page-head {
    align-items: flex-start;
  }
}
</style>
