<script setup lang="ts">
import { ElButton } from 'element-plus';

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost' | 'bare';
    size?: 'small' | 'default';
    nativeType?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
    block?: boolean;
  }>(),
  {
    variant: 'primary',
    size: 'default',
    nativeType: 'button',
    disabled: false,
    loading: false,
    block: false,
  },
);
</script>

<template>
  <ElButton
    :class="[
      variant === 'bare' ? 'base-btn--bare' : 'base-btn',
      `base-btn--${variant}`,
      `base-btn--${size}`,
      { 'base-btn--block': block },
    ]"
    :native-type
    :disabled
    :loading
  >
    <slot />
  </ElButton>
</template>

<style scoped lang="scss">
.base-btn {
  height: auto;
  margin-left: 0;
  padding: 9px 14px;
  border: 1px solid transparent;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.2;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    opacity 0.15s ease;
}

.base-btn + .base-btn {
  margin-left: 0;
}

.base-btn :deep(> span) {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.base-btn--small {
  padding: 7px 11px;
  font-size: 0.85rem;
}

.base-btn--block {
  width: 100%;
}

.base-btn--primary {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.base-btn--primary:hover,
.base-btn--primary:focus-visible {
  background: var(--primary-hover);
  border-color: var(--primary-hover);
  color: #fff;
}

.base-btn--secondary {
  background: var(--bg-elevated);
  border-color: var(--border);
  color: var(--text);
}

.base-btn--secondary:hover,
.base-btn--secondary:focus-visible {
  background: var(--bg-elevated);
  border-color: var(--primary);
  color: var(--primary);
}

.base-btn--ghost {
  background: transparent;
  border-color: var(--border);
  color: var(--text-muted);
}

.base-btn--ghost:hover,
.base-btn--ghost:focus-visible {
  background: var(--bg-muted);
  border-color: var(--border);
  color: var(--text);
}

.base-btn--danger {
  background: var(--danger);
  border-color: var(--danger);
  color: #fff;
}

.base-btn--danger:hover,
.base-btn--danger:focus-visible {
  background: color-mix(in srgb, var(--danger) 85%, #000);
  border-color: color-mix(in srgb, var(--danger) 85%, #000);
  color: #fff;
}

.base-btn--danger-ghost {
  background: transparent;
  border-color: color-mix(in srgb, var(--danger) 45%, transparent);
  color: var(--danger);
}

.base-btn--danger-ghost:hover,
.base-btn--danger-ghost:focus-visible {
  background: var(--danger-soft);
  border-color: color-mix(in srgb, var(--danger) 55%, transparent);
  color: var(--danger);
}

.base-btn:disabled,
.base-btn.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.base-btn--bare {
  height: auto;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: inherit;
}

.base-btn--bare:hover,
.base-btn--bare:focus-visible {
  border-color: transparent;
  background: transparent;
  color: inherit;
}
</style>
