import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { i18n } from './i18n';
import { lazyImage } from './directives/lazyImage';
import '@vant/touch-emulator';
import 'vant/lib/index.css';
import './styles/global.css';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(i18n);
app.directive('lazy', lazyImage);
app.mount('#app');

// 注册 Service Worker（生产环境）
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('SW register failed', err);
    });
  });
}
