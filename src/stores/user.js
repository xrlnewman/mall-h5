import { defineStore } from 'pinia';
import { authApi } from '@/api';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('mall_token') || '',
    info: JSON.parse(localStorage.getItem('mall_user') || 'null'),
  }),
  actions: {
    setToken(token) { this.token = token; localStorage.setItem('mall_token', token); },
    setInfo(info) { this.info = info; localStorage.setItem('mall_user', JSON.stringify(info)); },
    async smsLogin(phone, code) {
      const data = await authApi.smsLogin(phone, code);
      this.setToken(data.token);
      this.setInfo(data.user);
      return data;
    },
    async fetchMe() {
      const data = await authApi.me();
      this.setInfo(data);
      return data;
    },
    logout() {
      this.token = ''; this.info = null;
      localStorage.removeItem('mall_token');
      localStorage.removeItem('mall_user');
    },
  },
});
