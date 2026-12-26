<script setup lang="ts">
import BaseText from '@/shared/ui/BaseText.vue';
</script>

<template>
  <section class="card">
    <BaseText v-if="$slots.title" as="h3" class="card-title"><slot name="title" /></BaseText>
    <slot />
  </section>
</template>

<style scoped lang="scss">
.card {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}

.card-title {
  margin-bottom: 10px;
  font-size: 1.05rem;
  letter-spacing: -0.01em;
}
</style>
