<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { BarChart3, Moon, Settings, Sun, Wallet } from 'lucide-vue-next';
import { useIncomeStore } from '@/entities/entry';
import { resolveTheme } from '@/shared/lib/theme';
import BaseIconButton from '@/shared/ui/BaseIconButton.vue';
import BaseText from '@/shared/ui/BaseText.vue';

const store = useIncomeStore();

const isDark = computed(
  () =>
    resolveTheme(
      store.settings.theme,
      typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches,
    ) === 'dark',
);

function toggleTheme(): void {
  store.setTheme(isDark.value ? 'light' : 'dark');
}
</script>

<template>
  <header class="app-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand">
        <span class="brand-mark" aria-hidden="true">
          <img class="brand-logo" src="/brand-mark.svg" alt="" />
        </span>
        <BaseText as="span" class="brand-text">Доходник</BaseText>
      </RouterLink>

      <nav class="nav" aria-label="Основная навигация">
        <RouterLink to="/" class="nav-link" active-class="active" exact-active-class="active">
          <Wallet :size="17" />
          <span>Месяц</span>
        </RouterLink>
        <RouterLink to="/summary" class="nav-link" active-class="active">
          <BarChart3 :size="17" />
          <span>Сводка</span>
        </RouterLink>
        <RouterLink to="/settings" class="nav-link" active-class="active">
          <Settings :size="17" />
          <span>Настройки</span>
        </RouterLink>
      </nav>

      <BaseIconButton
        class="theme-toggle"
        :label="isDark ? 'Включить светлую тему' : 'Включить тёмную тему'"
        :title="isDark ? 'Светлая тема' : 'Тёмная тема'"
        @click="toggleTheme"
      >
        <Sun v-if="isDark" :size="18" />
        <Moon v-else :size="18" />
      </BaseIconButton>
    </div>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: color-mix(in srgb, var(--bg-elevated) 88%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  min-height: 64px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-right: auto;
}

.brand-mark {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: inline-flex;
  flex-shrink: 0;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.brand-logo {
  width: 100%;
  height: 100%;
  display: block;
}

.brand-text {
  font-size: 1.05rem;
}

.nav {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--bg-muted);
  padding: 4px;
  border-radius: 12px;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 9px;
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 500;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.nav-link:hover {
  color: var(--text);
}

.nav-link.active {
  background: var(--bg-elevated);
  color: var(--primary);
  box-shadow: var(--shadow-sm);
}

@media (max-width: 680px) {
  .header-inner {
    flex-wrap: wrap;
    padding-top: 10px;
    padding-bottom: 10px;
    gap: 10px;
  }

  .brand {
    margin-right: 0;
  }

  .nav {
    order: 3;
    width: 100%;
    justify-content: space-between;
  }

  .nav-link {
    flex: 1;
    justify-content: center;
    padding: 8px 6px;
    font-size: 0.82rem;
  }

  .theme-toggle {
    margin-left: auto;
  }
}
</style>
