<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { FileSpreadsheet } from 'lucide-vue-next';
import type { AppData } from '@/entities/entry';
import { downloadExcelFile } from '@/shared/lib/download';
import { formatMonthTitle, isValidMonthString, listMonthsBetween } from '@/shared/lib/time';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseField from '@/shared/ui/BaseField.vue';
import BaseModal from '@/shared/ui/BaseModal.vue';
import BaseSegmented from '@/shared/ui/BaseSegmented.vue';
import BaseSelect from '@/shared/ui/BaseSelect.vue';
import BaseText from '@/shared/ui/BaseText.vue';
import { buildReportXlsx } from '@/features/export-xlsx/model/xlsx';

type ExportMode = 'single' | 'range';

const { data, month } = defineProps<{
  data: AppData;
  month: string;
}>();

const emit = defineEmits<{
  close: [];
}>();

const modeOptions = [
  { label: 'Один месяц', value: 'single' },
  { label: 'Несколько месяцев', value: 'range' },
];

const availableMonths = computed(() => {
  const months = [
    ...data.entries.map((entry) => entry.date.slice(0, 7)),
    month,
  ].filter(isValidMonthString);
  const sorted = [...new Set(months)].sort();
  const first = sorted[0] ?? month;
  const last = sorted[sorted.length - 1] ?? month;
  return listMonthsBetween(first, last);
});

const monthOptions = computed(() =>
  availableMonths.value.map((month) => ({
    value: month,
    label: formatMonthTitle(month),
  })),
);

const mode = ref<ExportMode>('single');
const singleMonth = ref(month);
const fromMonth = ref(month);
const toMonth = ref(month);
const loading = ref(false);
const submitError = ref('');

watch(mode, (value) => {
  submitError.value = '';
  if (value !== 'range') return;
  const index = availableMonths.value.indexOf(singleMonth.value);
  fromMonth.value = index > 0 ? availableMonths.value[index - 1]! : singleMonth.value;
  toMonth.value = singleMonth.value;
});

const selectedMonths = computed(() =>
  mode.value === 'single'
    ? [singleMonth.value]
    : listMonthsBetween(fromMonth.value, toMonth.value),
);

const rangeError = computed(() => {
  if (mode.value !== 'range') return '';
  if (fromMonth.value > toMonth.value) return 'Начало периода не может быть позже конца';
  if (fromMonth.value === toMonth.value) return 'Выберите период минимум из двух месяцев';
  return '';
});

const displayError = computed(() => rangeError.value || submitError.value);

async function submit(): Promise<void> {
  if (loading.value || displayError.value || selectedMonths.value.length === 0) return;
  submitError.value = '';
  loading.value = true;
  try {
    const months = selectedMonths.value;
    const first = months[0]!;
    const last = months[months.length - 1]!;
    const filename = months.length === 1 ? `income-${first}.xlsx` : `income-${first}_${last}.xlsx`;
    const bytes = await buildReportXlsx(data, months);
    downloadExcelFile(filename, bytes);
    emit('close');
  } catch (error) {
    submitError.value = error instanceof Error ? error.message : 'Не удалось сформировать файл';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <BaseModal :model-value="true" title="Excel-сводка" width="480px" @close="emit('close')">
    <div class="export-form" data-testid="export-xlsx-modal">
      <BaseText as="p" variant="muted" class="export-hint">
        Выберите отчётный период. Каждый месяц будет выведен на отдельном листе.
      </BaseText>

      <BaseField label="Отчётный период">
        <BaseSegmented v-model="mode" :options="modeOptions" data-testid="export-mode" />
      </BaseField>

      <BaseField v-if="mode === 'single'" label="Месяц">
        <BaseSelect v-model="singleMonth" :options="monthOptions" data-testid="export-month" />
      </BaseField>
      <div v-else class="export-period">
        <BaseField label="С месяца">
          <BaseSelect v-model="fromMonth" :options="monthOptions" data-testid="export-from" />
        </BaseField>
        <BaseField label="По месяц">
          <BaseSelect v-model="toMonth" :options="monthOptions" data-testid="export-to" />
        </BaseField>
      </div>

      <BaseText v-if="displayError" as="p" variant="error" class="export-error" role="alert">
        {{ displayError }}
      </BaseText>
      <BaseText v-else as="p" variant="muted" class="export-summary">
        Листов в файле: <BaseText as="strong">{{ selectedMonths.length }}</BaseText>
        <span class="export-months">{{ selectedMonths.map(formatMonthTitle).join(', ') }}</span>
      </BaseText>
    </div>

    <template #footer>
      <div class="modal-actions">
        <BaseButton
          data-testid="export-confirm"
          :disabled="Boolean(displayError) || selectedMonths.length === 0"
          :loading
          @click="submit"
        >
          <FileSpreadsheet :size="16" /> Скачать .xlsx
        </BaseButton>
        <BaseButton variant="secondary" @click="emit('close')">Отмена</BaseButton>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped lang="scss">
.export-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.export-hint {
  font-size: 0.9rem;
}

.export-period {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.export-error {
  padding: 9px 11px;
  border-radius: 9px;
  background: var(--danger-soft);
  font-size: 0.85rem;
  font-weight: 500;
}

.export-summary {
  font-size: 0.88rem;
}

.export-summary :deep(strong) {
  color: var(--text);
}

.export-months {
  display: block;
  margin-top: 4px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

@media (max-width: 520px) {
  .export-period {
    grid-template-columns: 1fr;
  }
}
</style>
