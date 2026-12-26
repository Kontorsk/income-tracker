import { createPinia } from 'pinia';
import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import 'element-plus/theme-chalk/dark/css-vars.css';
import '@/app/styles/index.scss';
import App from '@/app/App.vue';
import { router } from '@/app/router';

createApp(App).use(createPinia()).use(router).use(ElementPlus).mount('#app');
