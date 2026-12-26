<script setup lang="ts">
import BaseText from '@/shared/ui/BaseText.vue';

defineProps<{
  title: string;
  description: string;
}>();
</script>

<template>
  <div class="empty-state" data-testid="empty-state">
    <span class="empty-icon"><slot name="icon" /></span>
    <BaseText as="h3" class="empty-title">{{ title }}</BaseText>
    <BaseText as="p" variant="muted" class="empty-description">{{ description }}</BaseText>
    <slot />
  </div>
</template>

<style scoped lang="scss">
.empty-state {
  padding: 46px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.empty-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
  background: var(--primary-soft);
  margin-bottom: 4px;
}

.empty-title {
  font-size: 1.1rem;
}

.empty-description {
  max-width: 440px;
  margin-bottom: 8px;
  font-size: 0.88rem;
}
</style>
