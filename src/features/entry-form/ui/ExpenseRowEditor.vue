<script setup lang="ts">
import { computed } from 'vue';
import { Trash2 } from 'lucide-vue-next';
import { MAX_AMOUNT_INPUT_LENGTH, MAX_COMMENT_LENGTH } from '@/entities/entry';
import BaseField from '@/shared/ui/BaseField.vue';
import BaseIconButton from '@/shared/ui/BaseIconButton.vue';
import BaseInput from '@/shared/ui/BaseInput.vue';
import type { ExpenseRow } from '@/features/entry-form/model/useEntryForm';

const props = defineProps<{
  row: ExpenseRow;
  index: number;
}>();

const emit = defineEmits<{
  remove: [];
  update: [patch: Partial<ExpenseRow>];
}>();

const amount = computed({
  get: () => props.row.amount,
  set: (value: string) => emit('update', { amount: value }),
});

const comment = computed({
  get: () => props.row.comment,
  set: (value: string) => emit('update', { comment: value }),
});
</script>

<template>
  <div class="expense-row-edit" :data-testid="`expense-row-${props.index}`">
    <BaseField label="Сумма, ₽">
      <BaseInput
        v-model="amount"
        inputmode="decimal"
        :name="`expense-${props.index}`"
        :data-testid="props.index === 0 ? 'expense-amount' : `expense-amount-${props.index}`"
        :maxlength="MAX_AMOUNT_INPUT_LENGTH"
        placeholder="0"
      />
    </BaseField>
    <BaseField label="Описание">
      <BaseInput
        v-model="comment"
        :name="`expense-description-${props.index}`"
        :data-testid="
          props.index === 0 ? 'expense-description' : `expense-description-${props.index}`
        "
        :maxlength="MAX_COMMENT_LENGTH"
        placeholder="например, материалы"
      />
    </BaseField>
    <BaseIconButton
      class="row-remove"
      :label="`Удалить расход ${props.index + 1}`"
      :data-testid="props.index === 0 ? 'remove-expense' : `remove-expense-${props.index}`"
      @click="emit('remove')"
    >
      <Trash2 :size="16" />
    </BaseIconButton>
  </div>
</template>

<style scoped lang="scss">
.expense-row-edit {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr) auto;
  gap: 10px;
  align-items: end;
}

.row-remove {
  margin-bottom: 2px;
}

@media (max-width: 680px) {
  .expense-row-edit {
    grid-template-columns: 1fr;
  }

  .row-remove {
    justify-self: start;
  }
}
</style>
