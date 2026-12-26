<script setup lang="ts">
import { ElSegmented } from 'element-plus';

defineProps<{
  modelValue: string;
  options: Array<{ label: string; value: string }>;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <ElSegmented
    class="base-segmented"
    :model-value
    :options
    @update:model-value="(value: string | number | boolean) => emit('update:modelValue', String(value))"
  />
</template>

<style scoped lang="scss">
.base-segmented {
  --el-segmented-bg-color: var(--bg-muted);
  --el-segmented-color: var(--text-muted);
  --el-segmented-item-selected-bg-color: var(--primary);
  --el-segmented-item-selected-color: #fff;
  --el-segmented-item-hover-bg-color: var(--bg-elevated);
  --el-segmented-item-hover-color: var(--text);
  width: 100%;
  padding: 4px;
  border-radius: 10px;
}

.base-segmented :deep(.el-segmented__group) {
  width: 100%;
}

.base-segmented :deep(.el-segmented__item) {
  flex: 1;
  justify-content: center;
  min-height: 32px;
  padding: 0 10px;
  font-weight: 600;
}
</style>
