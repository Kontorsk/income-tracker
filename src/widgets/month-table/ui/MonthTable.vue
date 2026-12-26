<script setup lang="ts">
import { computed, ref } from 'vue';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-vue-next';
import { formatExpenseDetails } from '@/entities/entry';
import { entryExpenseTotal, incomeHourly } from '@/entities/entry';
import {
  sortEntries,
  type SortDirection,
  type SortKey,
} from '@/entities/entry';
import type { DayEntry } from '@/entities/entry';
import {
  formatDateCell,
  formatHoursOrDash,
  formatMoney,
  formatRate,
  formatWeekdayShort,
} from '@/shared/lib/time';
import BaseButton from '@/shared/ui/BaseButton.vue';

const props = defineProps<{
  entries: DayEntry[];
}>();

const emit = defineEmits<{
  edit: [entry: DayEntry];
}>();

const sortKey = ref<SortKey | null>(null);
const sortDirection = ref<SortDirection>('asc');
const hoveredEntryId = ref<string | null>(null);

const sortedEntries = computed(() =>
  sortKey.value ? sortEntries(props.entries, sortKey.value, sortDirection.value) : props.entries,
);

function toggleSort(key: SortKey): void {
  if (sortKey.value === key) {
    if (sortDirection.value === 'asc') {
      sortDirection.value = 'desc';
      return;
    }
    sortKey.value = null;
    sortDirection.value = 'asc';
    return;
  }
  sortKey.value = key;
  sortDirection.value = 'asc';
}

function sortButtonTitle(key: SortKey): string {
  if (sortKey.value !== key) return 'Сортировать по возрастанию';
  if (sortDirection.value === 'asc') return 'Сортировать по убыванию';
  return 'Сбросить сортировку';
}

function sortIcon(key: SortKey) {
  if (sortKey.value !== key) return ChevronsUpDown;
  return sortDirection.value === 'asc' ? ArrowUp : ArrowDown;
}

function ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
  if (sortKey.value !== key) return 'none';
  return sortDirection.value === 'asc' ? 'ascending' : 'descending';
}
</script>

<template>
  <div class="table-wrap table-wrap-tall">
    <table class="entries-table entries-table-grouped" data-testid="entries-table">
      <colgroup>
        <col class="col-date" />
        <col class="col-desc" />
        <col class="col-num" />
        <col class="col-num" />
        <col class="col-num" />
        <col class="col-desc" />
        <col class="col-num" />
      </colgroup>
      <thead>
        <tr>
          <th rowspan="2" class="col-date" :aria-sort="ariaSort('date')">
            <BaseButton
              variant="bare"
              class="sort-btn"
              data-testid="sort-date"
              :title="sortButtonTitle('date')"
              @click="toggleSort('date')"
            >
              Дата
              <component
                :is="sortIcon('date')"
                :size="13"
                class="sort-icon"
                :class="{ active: sortKey === 'date' }"
              />
            </BaseButton>
          </th>
          <th colspan="4" class="group-head">Доход</th>
          <th colspan="2" class="group-head">Расход</th>
        </tr>
        <tr class="subhead">
          <th class="col-desc" :aria-sort="ariaSort('incomeDescription')">
            <BaseButton
              variant="bare"
              class="sort-btn"
              data-testid="sort-income-description"
              :title="sortButtonTitle('incomeDescription')"
              @click="toggleSort('incomeDescription')"
            >
              Описание
              <component
                :is="sortIcon('incomeDescription')"
                :size="13"
                class="sort-icon"
                :class="{ active: sortKey === 'incomeDescription' }"
              />
            </BaseButton>
          </th>
          <th class="num" :aria-sort="ariaSort('incomeAmount')">
            <BaseButton
              variant="bare"
              class="sort-btn"
              data-testid="sort-income-amount"
              :title="sortButtonTitle('incomeAmount')"
              @click="toggleSort('incomeAmount')"
            >
              Сумма
              <component
                :is="sortIcon('incomeAmount')"
                :size="13"
                class="sort-icon"
                :class="{ active: sortKey === 'incomeAmount' }"
              />
            </BaseButton>
          </th>
          <th class="num" :aria-sort="ariaSort('incomeHours')">
            <BaseButton
              variant="bare"
              class="sort-btn"
              data-testid="sort-income-hours"
              :title="sortButtonTitle('incomeHours')"
              @click="toggleSort('incomeHours')"
            >
              Часы
              <component
                :is="sortIcon('incomeHours')"
                :size="13"
                class="sort-icon"
                :class="{ active: sortKey === 'incomeHours' }"
              />
            </BaseButton>
          </th>
          <th class="num" :aria-sort="ariaSort('incomeRate')">
            <BaseButton
              variant="bare"
              class="sort-btn"
              data-testid="sort-income-rate"
              :title="sortButtonTitle('incomeRate')"
              @click="toggleSort('incomeRate')"
            >
              ₽/час
              <component
                :is="sortIcon('incomeRate')"
                :size="13"
                class="sort-icon"
                :class="{ active: sortKey === 'incomeRate' }"
              />
            </BaseButton>
          </th>
          <th class="col-desc col-expense-start" :aria-sort="ariaSort('expenseDescription')">
            <BaseButton
              variant="bare"
              class="sort-btn"
              data-testid="sort-expense-description"
              :title="sortButtonTitle('expenseDescription')"
              @click="toggleSort('expenseDescription')"
            >
              Описание
              <component
                :is="sortIcon('expenseDescription')"
                :size="13"
                class="sort-icon"
                :class="{ active: sortKey === 'expenseDescription' }"
              />
            </BaseButton>
          </th>
          <th class="num" :aria-sort="ariaSort('expenseAmount')">
            <BaseButton
              variant="bare"
              class="sort-btn"
              data-testid="sort-expense-amount"
              :title="sortButtonTitle('expenseAmount')"
              @click="toggleSort('expenseAmount')"
            >
              Сумма
              <component
                :is="sortIcon('expenseAmount')"
                :size="13"
                class="sort-icon"
                :class="{ active: sortKey === 'expenseAmount' }"
              />
            </BaseButton>
          </th>
        </tr>
      </thead>
      <tbody>
        <template v-for="(entry, entryIndex) in sortedEntries" :key="entry.id">
          <tr
            v-if="entry.incomes.length === 0"
            class="entry-row"
            :class="{
              'group-alt': entryIndex % 2 === 1,
              'row-hover': hoveredEntryId === entry.id,
            }"
            tabindex="0"
            data-testid="entry-row"
            :data-date="entry.date"
            @click="emit('edit', entry)"
            @keydown.enter="emit('edit', entry)"
            @mouseenter="hoveredEntryId = entry.id"
            @mouseleave="hoveredEntryId = null"
            @focus="hoveredEntryId = entry.id"
            @blur="hoveredEntryId = null"
          >
            <td class="col-date">
              <div class="date-cell">
                {{ formatDateCell(entry.date) }}
                <span class="date-weekday">{{ formatWeekdayShort(entry.date) }}</span>
              </div>
              <div v-if="entry.note" class="cell-sub">{{ entry.note }}</div>
            </td>
            <td class="col-desc muted-cell">—</td>
            <td class="num muted-cell">—</td>
            <td class="num muted-cell">—</td>
            <td class="num muted-cell">—</td>
            <td
              class="col-desc col-expense-start"
              :class="{ 'muted-cell': !formatExpenseDetails(entry) }"
              :title="formatExpenseDetails(entry) || undefined"
            >
              {{ formatExpenseDetails(entry) || '—' }}
            </td>
            <td class="num">
              <template v-if="entryExpenseTotal(entry)">
                <span class="money-cell">{{ formatMoney(entryExpenseTotal(entry)) }}</span>
              </template>
              <span v-else class="muted-cell">—</span>
            </td>
          </tr>
          <template v-else>
            <tr
              v-for="(item, index) in entry.incomes"
              :key="item.id"
              class="entry-row"
              :class="{
                'row-continuation': index > 0,
                'group-alt': entryIndex % 2 === 1,
                'row-hover': hoveredEntryId === entry.id,
              }"
              tabindex="0"
              :data-testid="index === 0 ? 'entry-row' : undefined"
              :data-date="entry.date"
              @click="emit('edit', entry)"
              @keydown.enter="emit('edit', entry)"
              @mouseenter="hoveredEntryId = entry.id"
              @mouseleave="hoveredEntryId = null"
              @focus="hoveredEntryId = entry.id"
              @blur="hoveredEntryId = null"
            >
              <td v-if="index === 0" :rowspan="entry.incomes.length" class="col-date">
                <div class="date-cell">
                  {{ formatDateCell(entry.date) }}
                  <span class="date-weekday">{{ formatWeekdayShort(entry.date) }}</span>
                </div>
                <div v-if="entry.note" class="cell-sub">{{ entry.note }}</div>
              </td>
              <td
                class="col-desc"
                :class="{ 'muted-cell': !item.comment.trim() }"
                :title="item.comment.trim() || undefined"
              >
                {{ item.comment.trim() || '—' }}
              </td>
              <td class="num">
                <span class="money-cell">{{ formatMoney(item.amount) }}</span>
              </td>
              <td class="num">
                {{ item.hours !== null && item.hours > 0 ? formatHoursOrDash(item.hours) : '—' }}
              </td>
              <td class="num">{{ formatRate(incomeHourly(item.amount, item.hours)) }}</td>
              <td
                v-if="index === 0"
                :rowspan="entry.incomes.length"
                class="col-desc col-expense-start"
                :class="{ 'muted-cell': !formatExpenseDetails(entry) }"
                :title="formatExpenseDetails(entry) || undefined"
              >
                {{ formatExpenseDetails(entry) || '—' }}
              </td>
              <td v-if="index === 0" :rowspan="entry.incomes.length" class="num">
                <template v-if="entryExpenseTotal(entry)">
                  <span class="money-cell">{{ formatMoney(entryExpenseTotal(entry)) }}</span>
                </template>
                <span v-else class="muted-cell">—</span>
              </td>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
  </div>
</template>

<style scoped lang="scss">
.table-wrap {
  overflow-x: auto;
}

.table-wrap-tall {
  min-height: 0;
  max-height: 100%;
  overflow: auto;
}

.entries-table {
  width: 100%;
  min-width: 960px;
  margin: 0 auto;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.9rem;
}

.entries-table th,
.entries-table td {
  padding: 11px 18px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}

.entries-table th {
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  background: var(--bg-muted);
  white-space: nowrap;
}

.entries-table .col-date {
  width: 14%;
}

.entries-table .col-desc {
  width: 15%;
}

.entries-table .col-num {
  width: 14%;
}

.entries-table thead th {
  background: var(--bg-muted);
  border-bottom: 1px solid var(--border);
}

.entries-table thead tr:first-child th {
  position: sticky;
  top: 0;
  z-index: 3;
  height: 34px;
  padding-top: 0;
  padding-bottom: 0;
  vertical-align: middle;
}

.entries-table thead tr.subhead th {
  position: sticky;
  top: 34px;
  z-index: 2;
  height: 32px;
  padding-top: 0;
  padding-bottom: 0;
  vertical-align: middle;
  border-bottom: 0;
}

.entries-table thead .group-head {
  text-align: center;
  border-left: 0;
  border-right: 1px solid var(--border);
}

.entries-table thead tr:first-child th:last-child {
  border-right: 0;
}

.entries-table th.col-date,
.entries-table td.col-date {
  border-right: 1px solid var(--border);
}

.entries-table td.col-date {
  vertical-align: middle;
}

.entries-table th.col-expense-start,
.entries-table td.col-expense-start {
  border-left: 1px solid var(--border);
}

.entries-table th.num,
.entries-table td.num {
  text-align: left;
}

.entries-table td.col-desc {
  overflow-wrap: anywhere;
  line-height: 1.35;
}

.entries-table tbody td {
  border-top: 1px solid var(--border);
  border-bottom: 0;
  vertical-align: middle;
}

.entries-table tbody tr.row-continuation td {
  border-top: 0;
}

.entries-table tbody tr.group-alt td {
  background: color-mix(in srgb, var(--bg-muted) 45%, transparent);
}

.entries-table tbody tr.row-hover td {
  background: var(--primary-soft);
}

.entry-row {
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.entry-row:focus-visible {
  outline: none;
}

.date-cell {
  font-weight: 600;
  white-space: nowrap;
}

.date-weekday {
  margin-left: 4px;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-muted);
}

.money-cell {
  font-weight: 600;
}

.cell-sub {
  margin-top: 2px;
  font-size: 0.74rem;
  color: var(--text-muted);
  font-weight: 500;
  overflow-wrap: anywhere;
}

.muted-cell {
  color: var(--text-muted);
}

.entries-table .sort-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
}

.entries-table .sort-btn:hover {
  color: var(--text);
}

.entries-table .sort-btn :deep(> span) {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.sort-icon {
  opacity: 0.45;
  flex-shrink: 0;
  transition:
    opacity 0.15s ease,
    color 0.15s ease;
}

.entries-table .sort-btn:hover .sort-icon {
  opacity: 0.8;
}

.sort-icon.active {
  opacity: 1;
  color: var(--primary);
}
</style>
