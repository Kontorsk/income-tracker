<script setup lang="ts">
import { ElInput } from 'element-plus';

withDefaults(
  defineProps<{
    modelValue?: string | number;
    type?: string;
    placeholder?: string;
    maxlength?: number | string;
    name?: string;
    disabled?: boolean;
  }>(),
  { modelValue: '', type: 'text', disabled: false },
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <ElInput
    class="base-input"
    :model-value
    :type
    :placeholder
    :maxlength
    :name
    :disabled
    @update:model-value="(value: string | number) => emit('update:modelValue', String(value))"
  />
</template>

<style scoped lang="scss">
.base-input {
  --el-input-height: 38px;
  font-size: 0.92rem;
}

.base-input :deep(.el-input__wrapper) {
  padding: 4px 11px;
  border-radius: 10px;
  background: var(--bg);
  box-shadow: 0 0 0 1px var(--border) inset;
}

.base-input :deep(.el-input__wrapper.is-focus) {
  box-shadow:
    0 0 0 1px var(--primary) inset,
    0 0 0 3px color-mix(in srgb, var(--primary) 20%, transparent);
}

.base-input :deep(.el-input__inner) {
  height: 28px;
  line-height: 28px;
  color: var(--text);
  font-weight: 500;
}

.base-input :deep(.el-input__inner::placeholder) {
  color: var(--text-muted);
}
</style>
