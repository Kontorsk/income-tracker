<script setup lang="ts">
import { ElOption, ElSelect } from 'element-plus';

defineProps<{
  modelValue: string;
  options: Array<{ value: string; label: string }>;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <ElSelect
    class="base-select"
    :model-value
    @update:model-value="(value: string) => emit('update:modelValue', value)"
  >
    <ElOption
      v-for="option in options"
      :key="option.value"
      :label="option.label"
      :value="option.value"
    />
  </ElSelect>
</template>

<style scoped lang="scss">
.base-select {
  width: 100%;
}

.base-select :deep(.el-select__wrapper) {
  min-height: 38px;
  padding: 3px 11px;
  border-radius: 10px;
  background: var(--bg);
  box-shadow: 0 0 0 1px var(--border) inset;
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--text);
}

.base-select :deep(.el-select__wrapper.is-focused) {
  box-shadow:
    0 0 0 1px var(--primary) inset,
    0 0 0 3px color-mix(in srgb, var(--primary) 20%, transparent);
}

.base-select :deep(.el-select__wrapper.is-hovering:not(.is-focused)) {
  box-shadow: 0 0 0 1px var(--border) inset;
}

.base-select :deep(.el-select__caret) {
  color: var(--text-muted);
}
</style>
