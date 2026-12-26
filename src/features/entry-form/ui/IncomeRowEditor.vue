<script setup lang="ts">
import { computed } from 'vue';
import { Trash2 } from 'lucide-vue-next';
import {
  MAX_AMOUNT_INPUT_LENGTH,
  MAX_COMMENT_LENGTH,
  MAX_HOURS_INPUT_LENGTH,
} from '@/entities/entry';
import BaseField from '@/shared/ui/BaseField.vue';
import BaseIconButton from '@/shared/ui/BaseIconButton.vue';
import BaseInput from '@/shared/ui/BaseInput.vue';
import type { IncomeRow } from '@/features/entry-form/model/useEntryForm';

const props = defineProps<{
  row: IncomeRow;
  index: number;
}>();

const emit = defineEmits<{
  remove: [];
  update: [patch: Partial<IncomeRow>];
}>();

const amount = computed({
  get: () => props.row.amount,
  set: (value: string) => emit('update', { amount: value }),
});

const hours = computed({
  get: () => props.row.hours,
  set: (value: string) => emit('update', { hours: value }),
});

const comment = computed({
  get: () => props.row.comment,
  set: (value: string) => emit('update', { comment: value }),
});
</script>

<template>
  <div class="income-row-edit" :data-testid="`income-row-${props.index}`">
    <BaseField label="Сумма, ₽">
      <BaseInput
        v-model="amount"
        inputmode="decimal"
        :name="`income-amount-${props.index}`"
        :data-testid="props.index === 0 ? 'income-amount' : `income-amount-${props.index}`"
        :maxlength="MAX_AMOUNT_INPUT_LENGTH"
        placeholder="0"
      />
    </BaseField>
    <BaseField label="Описание">
      <BaseInput
        v-model="comment"
        :name="`income-description-${props.index}`"
        :data-testid="
          props.index === 0 ? 'income-description' : `income-description-${props.index}`
        "
        :maxlength="MAX_COMMENT_LENGTH"
        placeholder="например, Студия"
      />
    </BaseField>
    <BaseIconButton
      class="row-remove"
      :label="`Удалить доход ${props.index + 1}`"
      :data-testid="props.index === 0 ? 'remove-income' : `remove-income-${props.index}`"
      @click="emit('remove')"
    >
      <Trash2 :size="16" />
    </BaseIconButton>
    <BaseField label="Часы" class="income-hours-cell">
      <BaseInput
        v-model="hours"
        inputmode="decimal"
        :name="`income-hours-${props.index}`"
        :data-testid="props.index === 0 ? 'income-hours' : `income-hours-${props.index}`"
        :maxlength="MAX_HOURS_INPUT_LENGTH"
        placeholder="0"
      />
    </BaseField>
  </div>
</template>

<style scoped lang="scss">
.income-row-edit {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr) auto;
  gap: 10px;
  align-items: end;
}

.income-hours-cell {
  grid-column: 1;
  grid-row: 2;
}

.row-remove {
  margin-bottom: 2px;
}

@media (max-width: 680px) {
  .income-row-edit {
    grid-template-columns: 1fr;
  }

  .income-hours-cell {
    grid-column: auto;
    grid-row: auto;
  }

  .row-remove {
    justify-self: start;
  }
}
</style>
