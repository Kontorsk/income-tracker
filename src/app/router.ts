import { createRouter, createWebHistory } from 'vue-router';
import MonthPage from '@/pages/month/ui/MonthPage.vue';
import SummaryPage from '@/pages/summary/ui/SummaryPage.vue';
import SettingsPage from '@/pages/settings/ui/SettingsPage.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'month', component: MonthPage },
    { path: '/summary', name: 'summary', component: SummaryPage },
    { path: '/settings', name: 'settings', component: SettingsPage },
  ],
});
