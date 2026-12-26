<script setup lang="ts">
import BaseText from '@/shared/ui/BaseText.vue';

defineProps<{
  label: string;
}>();
</script>

<template>
  <label class="base-field">
    <BaseText as="span" class="base-field-label">{{ label }}</BaseText>
    <slot />
  </label>
</template>

<style scoped lang="scss">
.base-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
}

.base-field-label {
  font: inherit;
  color: inherit;
}
</style>
