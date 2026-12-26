<script setup lang="ts">
type TextTag = 'p' | 'span' | 'div' | 'h2' | 'h3' | 'h4' | 'strong' | 'small';

withDefaults(
  defineProps<{
    as?: TextTag;
    variant?: 'default' | 'muted' | 'error' | 'success';
  }>(),
  { as: 'p', variant: 'default' },
);
</script>

<template>
  <component
    :is="as"
    class="base-text"
    :class="variant !== 'default' ? `base-text--${variant}` : undefined"
  >
    <slot />
  </component>
</template>

<style scoped lang="scss">
.base-text {
  margin: 0;
}

.base-text--muted {
  color: var(--text-muted);
  font-size: 0.88rem;
}

.base-text--error {
  color: var(--danger);
}

.base-text--success {
  color: var(--success);
}
</style>
