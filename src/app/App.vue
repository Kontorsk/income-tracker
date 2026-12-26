<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue';
import { RouterLink, RouterView } from 'vue-router';
import AppHeader from '@/widgets/app-header/ui/AppHeader.vue';
import { applyTheme } from '@/shared/lib/theme';
import { useIncomeStore } from '@/entities/entry';

const store = useIncomeStore();
let cleanupTheme: (() => void) | undefined;

watch(
  () => store.settings.theme,
  (theme) => {
    cleanupTheme?.();
    cleanupTheme = applyTheme(theme);
  },
  { immediate: true },
);

onBeforeUnmount(() => cleanupTheme?.());
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <main class="main-content">
      <div class="container page-container">
        <RouterView />
      </div>
    </main>
    <footer class="footer container">
      Доходник · данные хранятся локально в браузере ·
      <RouterLink to="/settings">резервная копия</RouterLink>
    </footer>
  </div>
</template>

<style scoped lang="scss">
.app-shell {
  min-height: 100vh;
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.page-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding-top: 32px;
  padding-bottom: 32px;
}

.footer {
  flex-shrink: 0;
  padding-top: 16px;
  padding-bottom: 24px;
  color: var(--text-muted);
  font-size: 0.8rem;
  text-align: center;
}

.footer a {
  color: var(--primary);
  font-weight: 600;
}
</style>
