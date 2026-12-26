<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { formatMonthTitle } from '@/shared/lib/time';
import { useIncomeStore } from '@/entities/entry';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseIconButton from '@/shared/ui/BaseIconButton.vue';
import BaseText from '@/shared/ui/BaseText.vue';

withDefaults(defineProps<{ todayLabel?: string }>(), { todayLabel: 'Сегодня' });

const store = useIncomeStore();
</script>

<template>
  <div class="month-nav" data-testid="month-nav">
    <BaseIconButton label="Предыдущий месяц" @click="store.prevMonth()">
      <ChevronLeft :size="18" />
    </BaseIconButton>
    <BaseText as="h2" class="month-title" data-testid="month-title">
      {{ formatMonthTitle(store.selectedMonth) }}
    </BaseText>
    <BaseIconButton label="Следующий месяц" @click="store.nextMonth()">
      <ChevronRight :size="18" />
    </BaseIconButton>
    <BaseButton class="today-btn" variant="ghost" size="small" @click="store.goToday()">
      {{ todayLabel }}
    </BaseButton>
  </div>
</template>

<style scoped lang="scss">
.month-nav {
  display: flex;
  align-items: center;
  gap: 10px;
}

.month-title {
  min-width: 190px;
  font-size: 1.35rem;
  letter-spacing: -0.02em;
  text-align: center;
  text-transform: capitalize;
}

.today-btn {
  margin-left: 4px;
}

@media (max-width: 680px) {
  .month-title {
    min-width: 0;
    font-size: 1.1rem;
  }
}
</style>
