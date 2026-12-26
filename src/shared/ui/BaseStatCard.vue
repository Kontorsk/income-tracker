<script setup lang="ts">
defineProps<{
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
}>();
</script>

<template>
  <div class="stat-card" :class="{ accent }">
    <div class="stat-label">{{ label }}</div>
    <div class="stat-value">{{ value }}</div>
    <div v-if="hint" class="stat-hint">{{ hint }}</div>
  </div>
</template>

<style scoped lang="scss">
.stat-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px 18px;
  box-shadow: var(--shadow-sm);
}

.stat-card.accent {
  border-color: color-mix(in srgb, var(--primary) 45%, var(--border));
  background: linear-gradient(
    160deg,
    color-mix(in srgb, var(--primary-soft) 60%, var(--bg-elevated)),
    var(--bg-elevated)
  );
}

.stat-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-weight: 600;
}

.stat-value {
  margin-top: 6px;
  font-size: 1.55rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.stat-hint {
  margin-top: 4px;
  font-size: 0.8rem;
  color: var(--text-muted);
}
</style>
