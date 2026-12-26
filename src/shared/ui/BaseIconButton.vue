<script setup lang="ts">
import { ElButton } from 'element-plus';

withDefaults(
  defineProps<{
    label: string;
    title?: string;
    disabled?: boolean;
  }>(),
  { disabled: false },
);
</script>

<template>
  <ElButton
    class="base-icon-btn icon-btn"
    :aria-label="label"
    :title="title ?? label"
    :disabled
  >
    <slot />
  </ElButton>
</template>

<style scoped lang="scss">
.base-icon-btn {
  width: 36px;
  height: 36px;
  margin-left: 0;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg-elevated);
  color: var(--text-muted);
}

.base-icon-btn + .base-icon-btn {
  margin-left: 0;
}

.base-icon-btn:hover,
.base-icon-btn:focus-visible {
  background: var(--bg-elevated);
  border-color: var(--primary);
  color: var(--text);
}

.base-icon-btn :deep(> span) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
