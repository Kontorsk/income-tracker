<script setup lang="ts">
import { Sparkles } from 'lucide-vue-next';
import BaseButton from '@/shared/ui/BaseButton.vue';

defineProps<{
  suggestions: string[];
  testId: string;
  label: string;
}>();

const emit = defineEmits<{
  pick: [suggestion: string];
}>();
</script>

<template>
  <div v-if="suggestions.length" class="suggestion-chips" :aria-label="label">
    <BaseButton
      v-for="suggestion in suggestions"
      :key="suggestion"
      variant="bare"
      class="suggestion-chip"
      :data-testid="testId"
      :title="suggestion"
      :aria-label="`Подставить описание «${suggestion}»`"
      @click="emit('pick', suggestion)"
    >
      <Sparkles :size="13" aria-hidden="true" />
      <span class="suggestion-chip-label">{{ suggestion }}</span>
    </BaseButton>
  </div>
</template>

<style scoped lang="scss">
.suggestion-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
}

.suggestion-chips .suggestion-chip {
  display: inline-flex;
  align-items: center;
  max-width: 190px;
  padding: 5px 10px;
  border: 1px dashed color-mix(in srgb, var(--primary) 45%, var(--border));
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.2;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    transform 0.15s ease;
}

.suggestion-chips .suggestion-chip :deep(> span) {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.suggestion-chips .suggestion-chip:hover {
  border-style: solid;
  border-color: var(--primary);
  background: color-mix(in srgb, var(--primary) 16%, var(--bg-elevated));
  transform: translateY(-1px);
}

.suggestion-chip-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
