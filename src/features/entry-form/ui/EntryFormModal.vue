<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { Plus, Trash2 } from 'lucide-vue-next';
import type { DayEntry } from '@/entities/entry';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseForm from '@/shared/ui/BaseForm.vue';
import BaseModal from '@/shared/ui/BaseModal.vue';
import BaseText from '@/shared/ui/BaseText.vue';
import {
  useEntryForm,
  type EntryFormSavePayload,
} from '@/features/entry-form/model/useEntryForm';
import EntryDateField from '@/features/entry-form/ui/EntryDateField.vue';
import ExpenseRowEditor from '@/features/entry-form/ui/ExpenseRowEditor.vue';
import IncomeRowEditor from '@/features/entry-form/ui/IncomeRowEditor.vue';
import SuggestionChips from '@/features/entry-form/ui/SuggestionChips.vue';

const props = withDefaults(
  defineProps<{
    entry?: DayEntry | null;
    defaultDate: string;
    incomeSuggestions?: string[];
    expenseSuggestions?: string[];
    externalError?: string;
  }>(),
  {
    entry: null,
    incomeSuggestions: () => [],
    expenseSuggestions: () => [],
    externalError: '',
  },
);

const emit = defineEmits<{
  save: [payload: EntryFormSavePayload];
  delete: [id: string];
  close: [];
}>();

const {
  date,
  incomeRows,
  expenseRows,
  parsed,
  availableIncomeSuggestions,
  availableExpenseSuggestions,
  addIncomeRow,
  removeIncomeRow,
  addExpenseRow,
  removeExpenseRow,
  updateIncomeRow,
  updateExpenseRow,
  applyIncomeSuggestion,
  applyExpenseSuggestion,
  validate,
} = useEntryForm(props);

const error = ref('');
const displayError = computed(() => error.value || props.externalError);
const confirmingDelete = ref(false);
const deleteAreaRef = ref<HTMLElement | null>(null);

function submit(): void {
  error.value = '';
  const validation = validate();
  if (validation) {
    error.value = validation;
    return;
  }
  emit('save', {
    ...(props.entry ? { id: props.entry.id } : {}),
    date: date.value,
    incomes: parsed.value.incomes.map((item) => ({ ...item })),
    expenses: parsed.value.expenses.map((item) => ({ ...item })),
    note: props.entry?.note ?? '',
  });
}

function onDocumentClick(event: MouseEvent): void {
  if (!confirmingDelete.value) return;
  const area = deleteAreaRef.value;
  if (area && event.target instanceof Node && area.contains(event.target)) return;
  confirmingDelete.value = false;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return;
  if (confirmingDelete.value) {
    confirmingDelete.value = false;
    return;
  }
  emit('close');
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  document.addEventListener('click', onDocumentClick);
});
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  document.removeEventListener('click', onDocumentClick);
});
</script>

<template>
  <BaseModal
    :model-value="true"
    :title="props.entry ? 'Редактирование записи' : 'Новая запись'"
    width="640px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="emit('close')"
  >
    <BaseForm class="form" data-testid="entry-form" @submit="submit">
      <EntryDateField v-model="date" />

      <div class="form-section">
        <BaseText as="div" class="section-title">Доходы</BaseText>
        <IncomeRowEditor
          v-for="(row, index) in incomeRows"
          :key="row.key"
          :row
          :index
          @remove="removeIncomeRow(row.key)"
          @update="updateIncomeRow(row.key, $event)"
        />
        <div class="row-actions">
          <BaseButton variant="ghost" size="small" data-testid="add-income" @click="addIncomeRow">
            <Plus :size="15" /> Добавить доход
          </BaseButton>
          <SuggestionChips
            :suggestions="availableIncomeSuggestions"
            test-id="income-suggestion"
            label="Подсказки описаний доходов"
            @pick="applyIncomeSuggestion"
          />
        </div>
      </div>

      <div class="form-section">
        <BaseText as="div" class="section-title">Расходы</BaseText>
        <ExpenseRowEditor
          v-for="(row, index) in expenseRows"
          :key="row.key"
          :row
          :index
          @remove="removeExpenseRow(row.key)"
          @update="updateExpenseRow(row.key, $event)"
        />
        <div class="row-actions">
          <BaseButton variant="ghost" size="small" data-testid="add-expense" @click="addExpenseRow">
            <Plus :size="15" /> Добавить расход
          </BaseButton>
          <SuggestionChips
            :suggestions="availableExpenseSuggestions"
            test-id="expense-suggestion"
            label="Подсказки описаний расходов"
            @pick="applyExpenseSuggestion"
          />
        </div>
      </div>

      <BaseText v-if="displayError" as="p" variant="error" class="form-error" role="alert">
        {{ displayError }}
      </BaseText>

      <div class="modal-actions">
        <div v-if="props.entry" ref="deleteAreaRef" class="delete-area">
          <BaseButton
            variant="danger-ghost"
            data-testid="entry-delete"
            aria-haspopup="dialog"
            :aria-expanded="confirmingDelete"
            @click="confirmingDelete = !confirmingDelete"
          >
            <Trash2 :size="16" /> Удалить
          </BaseButton>
          <div
            v-if="confirmingDelete"
            class="delete-popover"
            role="dialog"
            aria-label="Подтверждение удаления"
            data-testid="delete-popover"
          >
            <BaseText as="div" class="delete-popover-title">Удалить запись?</BaseText>
            <BaseText as="div" class="delete-popover-text">
              Запись будет удалена без возможности восстановления.
            </BaseText>
            <div class="delete-popover-actions">
              <BaseButton
                variant="danger"
                size="small"
                data-testid="entry-delete-confirm"
                @click="emit('delete', props.entry.id)"
              >
                Удалить
              </BaseButton>
              <BaseButton
                variant="ghost"
                size="small"
                data-testid="entry-delete-cancel"
                @click="confirmingDelete = false"
              >
                Отмена
              </BaseButton>
            </div>
            <span class="delete-popover-arrow" aria-hidden="true" />
          </div>
        </div>
        <span class="spacer" />
        <BaseButton native-type="submit" data-testid="entry-save">Сохранить</BaseButton>
        <BaseButton variant="ghost" @click="emit('close')">Отмена</BaseButton>
      </div>
    </BaseForm>
  </BaseModal>
</template>

<style scoped lang="scss">
.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-section + .form-section {
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.section-title {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.row-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.row-actions :deep(.suggestion-chips) {
  margin-left: auto;
}

.form-error {
  padding: 9px 11px;
  border-radius: 9px;
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 0.85rem;
  font-weight: 500;
}

.modal-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.spacer {
  flex: 1;
}

.delete-area {
  position: relative;
  display: inline-flex;
}

.delete-popover {
  position: absolute;
  left: 0;
  bottom: calc(100% + 14px);
  width: min(300px, calc(100vw - 40px));
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-md);
  z-index: 6;
}

.delete-popover-title {
  font-weight: 700;
  margin-bottom: 4px;
}

.delete-popover-text {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-bottom: 12px;
  line-height: 1.4;
}

.delete-popover-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.delete-popover-arrow {
  position: absolute;
  left: 34px;
  bottom: -7px;
  width: 12px;
  height: 12px;
  transform: rotate(45deg);
  background: var(--bg-elevated);
  border-right: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}
</style>
