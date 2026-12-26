<script setup lang="ts">
import { ref } from 'vue';
import { CalendarDays } from 'lucide-vue-next';
import { formatDateCell } from '@/shared/lib/time';
import BaseField from '@/shared/ui/BaseField.vue';

const model = defineModel<string>({ required: true });
const dateInputRef = ref<HTMLInputElement | null>(null);

function openDatePicker(): void {
  const input = dateInputRef.value;
  if (!input) return;
  try {
    if (typeof input.showPicker === 'function') input.showPicker();
    else input.focus();
  } catch {
    input.focus();
  }
}
</script>

<template>
  <BaseField label="Дата">
    <span class="date-field" data-testid="date-field">
      <span class="date-display" :class="{ 'is-placeholder': !model }" data-testid="date-display">
        {{ model ? formatDateCell(model) : 'ДД.ММ.ГГГГ' }}
      </span>
      <CalendarDays class="date-icon" :size="18" aria-hidden="true" />
      <input
        ref="dateInputRef"
        v-model="model"
        type="date"
        name="date"
        required
        class="date-native"
        data-testid="entry-date"
        @click="openDatePicker"
      />
    </span>
  </BaseField>
</template>

<style scoped lang="scss">
.date-field {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  padding: 9px 11px;
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--text);
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.date-field:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 20%, transparent);
}

.date-display {
  flex: 1;
  min-width: 0;
  font-variant-numeric: tabular-nums;
}

.date-display.is-placeholder {
  color: var(--text-muted);
}

.date-icon {
  flex-shrink: 0;
  color: var(--primary);
  pointer-events: none;
  position: relative;
  z-index: 1;
}

.date-native {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 10px;
  opacity: 0;
  cursor: pointer;
}

.date-native:focus {
  box-shadow: none;
}
</style>
