<script setup lang="ts">
import { computed } from 'vue';
import { formatMoneyCompact } from '@/shared/lib/time';
import BaseText from '@/shared/ui/BaseText.vue';

const props = defineProps<{
  items: Array<{ label: string; value: number; hint?: string }>;
}>();

const allZero = computed(() => props.items.every((item) => item.value === 0));
const maxValue = computed(() => Math.max(1, ...props.items.map((item) => Math.abs(item.value))));

function barHeight(value: number): string {
  if (value === 0) return '2px';
  const percent = Math.max(6, Math.round((Math.abs(value) / maxValue.value) * 100));
  return `${percent}%`;
}
</script>

<template>
  <div class="bar-chart" role="group" aria-label="График выплат по месяцам">
    <BaseText v-if="allZero" as="div" variant="muted" class="chart-empty" data-testid="chart-empty">
      Нет данных за последние 6 месяцев
    </BaseText>
    <template v-else>
      <div
        v-for="(item, index) in items"
        :key="index"
        class="bar-item"
        tabindex="0"
        :aria-label="
          item.value === 0
            ? item.label
            : (item.hint ?? `${item.label}: ${formatMoneyCompact(item.value)}`)
        "
      >
        <div v-if="item.value !== 0" class="bar-tooltip" role="tooltip" data-testid="bar-tooltip">
          {{ item.hint ?? `${item.label}: ${formatMoneyCompact(item.value)}` }}
        </div>
        <div class="bar-value">{{ formatMoneyCompact(item.value) }}</div>
        <div class="bar-track">
          <div
            class="bar-fill"
            :class="{ negative: item.value < 0 }"
            :style="{ height: barHeight(item.value) }"
          />
        </div>
        <div class="bar-label">{{ item.label }}</div>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.bar-chart {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 190px;
  padding-top: 12px;
  overflow: visible;
}

.bar-item {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: default;
  outline: none;
}

.bar-value {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
  white-space: nowrap;
}

.bar-track {
  flex: 1;
  width: 100%;
  max-width: 44px;
  border-radius: 10px;
  background: var(--bg-muted);
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}

.bar-fill {
  width: 100%;
  border-radius: 10px 10px 0 0;
  background: linear-gradient(180deg, var(--accent), var(--primary));
  transition: height 0.25s ease;
}

.bar-fill.negative {
  background: linear-gradient(180deg, var(--danger), color-mix(in srgb, var(--danger) 70%, #000));
}

.bar-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: capitalize;
}

.bar-tooltip {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%) translateY(4px);
  width: max-content;
  max-width: 290px;
  padding: 9px 11px;
  border-radius: 10px;
  border: 1px solid var(--tooltip-border);
  background: var(--tooltip-bg);
  color: var(--tooltip-text);
  font-size: 0.78rem;
  font-weight: 500;
  line-height: 1.4;
  white-space: normal;
  text-align: left;
  box-shadow: var(--shadow-md);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 0.12s ease,
    transform 0.12s ease,
    visibility 0.12s ease;
  z-index: 10;
}

.bar-item:hover .bar-tooltip,
.bar-item:focus-visible .bar-tooltip {
  opacity: 1;
  visibility: visible;
  transform: translateX(-50%) translateY(0);
}

.bar-item:first-child .bar-tooltip {
  left: 0;
  transform: translateX(0) translateY(4px);
}

.bar-item:first-child:hover .bar-tooltip,
.bar-item:first-child:focus-visible .bar-tooltip {
  transform: translateX(0) translateY(0);
}

.bar-item:last-child .bar-tooltip {
  left: auto;
  right: 0;
  transform: translateX(0) translateY(4px);
}

.bar-item:last-child:hover .bar-tooltip,
.bar-item:last-child:focus-visible .bar-tooltip {
  transform: translateX(0) translateY(0);
}

.bar-item:focus-visible .bar-track {
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 35%, transparent);
}

.chart-empty {
  width: 100%;
  height: 100%;
  min-height: 170px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 0.88rem;
  margin: 0;
}
</style>
