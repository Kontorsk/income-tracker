<script setup lang="ts">
import { computed, ref } from 'vue';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { FileSpreadsheet } from 'lucide-vue-next';
import BarChart from '@/widgets/bar-chart/ui/BarChart.vue';
import MonthNav from '@/widgets/month-nav/ui/MonthNav.vue';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseCard from '@/shared/ui/BaseCard.vue';
import BasePage from '@/shared/ui/BasePage.vue';
import BaseStatCard from '@/shared/ui/BaseStatCard.vue';
import BaseStatsGrid from '@/shared/ui/BaseStatsGrid.vue';
import BaseTable from '@/shared/ui/BaseTable.vue';
import BaseText from '@/shared/ui/BaseText.vue';
import { ExportXlsxModal } from '@/features/export-xlsx';
import { formatHours, formatHoursOrDash, formatMoney, formatMonthTitle, formatRate } from '@/shared/lib/time';
import { useIncomeStore } from '@/entities/entry';

const store = useIncomeStore();
const summary = computed(() => store.monthSummary);
const showExport = ref(false);

const sourceColumns = [
  { key: 'name', label: 'Доход', minWidth: 150 },
  { key: 'income', label: 'Сумма', align: 'right' as const, minWidth: 100 },
  { key: 'hours', label: 'Часы', align: 'right' as const, minWidth: 76 },
  { key: 'hourly', label: '₽/час', align: 'right' as const, minWidth: 132 },
];

const sourceRows = computed(() =>
  summary.value.sources.map((source) => ({
    id: source.key,
    name: source.name,
    income: formatMoney(source.income),
    hours: source.hours > 0 ? formatHoursOrDash(source.hours) : '—',
    hourly: formatRate(source.hourly),
  })),
);

const chartItems = computed(() =>
  store.summarySeries.map((item) => ({
    label: format(parseISO(`${item.month}-01`), 'LLL', { locale: ru }),
    value: item.net,
    hint: `${formatMonthTitle(item.month)}: доход ${formatMoney(item.incomeTotal)}, расход ${formatMoney(item.expenseTotal)}, часы ${formatHours(item.hoursTotal)}, ${formatRate(item.grossHourly ?? 0)}, чистый доход ${formatMoney(item.net)}`,
  })),
);
</script>

<template>
  <BasePage>
    <div class="page-head">
      <MonthNav today-label="Текущий период" />
      <div class="page-actions">
        <BaseButton data-testid="export-xlsx" @click="showExport = true">
          <FileSpreadsheet :size="17" /> Excel-сводка
        </BaseButton>
      </div>
    </div>

    <BaseStatsGrid>
      <BaseStatCard label="Доход" :value="formatMoney(summary.incomeTotal)" />
      <BaseStatCard label="Расход" :value="formatMoney(summary.expenseTotal)" />
      <BaseStatCard label="Чистый доход" :value="formatMoney(summary.net)" accent />
      <BaseStatCard label="Часы" :value="formatHours(summary.hoursTotal)" />
      <BaseStatCard label="Средний ₽/ч" :value="formatRate(summary.grossHourly ?? 0)" />
      <BaseStatCard label="Чистый ₽/ч" :value="formatRate(summary.netHourly ?? 0)" />
    </BaseStatsGrid>

    <div class="panel-grid">
      <BaseCard>
        <template #title>По доходам</template>
        <BaseTable
          data-testid="source-breakdown"
          :columns="sourceColumns"
          :rows="sourceRows"
          row-key="id"
          max-height="clamp(170px, calc(100vh - 590px), 340px)"
          empty-text="За этот месяц доходов пока нет"
        />
        <BaseText as="p" variant="muted" class="summary-note">
          Средний ₽/час = весь доход / часы, чистый ₽/час = (доход − расход) / часы. Доходы без часов входят в
          доход, но часов не добавляют. Наведи курсор на столбец графика, чтобы увидеть детали.
        </BaseText>
      </BaseCard>

      <BaseCard>
        <template #title>Чистый доход за последние 6 месяцев</template>
        <BarChart :items="chartItems" />
      </BaseCard>
    </div>

    <ExportXlsxModal
      v-if="showExport"
      :data="store.data"
      :month="store.selectedMonth"
      @close="showExport = false"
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

.panel-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 16px;
  align-items: stretch;
}

.panel-grid > * {
  min-width: 0;
}

.summary-note {
  margin-top: 12px;
  font-size: 0.88rem;
}

@media (max-width: 900px) {
  .panel-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .page-head {
    align-items: flex-start;
  }
}
</style>
