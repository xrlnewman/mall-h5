import axios from 'axios';
import { showFailToast } from 'vant';
import router from '@/router';
import { useUserStore } from '@/stores/user';

// dev: 相对路径 → vite proxy 转发
// prod: 由 .env.production 决定 — 留空走部署同源 nginx 反代（推荐），
//       或填 VITE_API_BASE 走跨域绝对地址（需后端配 CORS）
const base = import.meta.env.VITE_API_BASE && import.meta.env.PROD
  ? `${import.meta.env.VITE_API_BASE}/api/mall`
  : '/api/mall';

const request = axios.create({
  baseURL: base,
  timeout: 15000,
});

request.interceptors.request.use(config => {
  const user = useUserStore();
  if (user.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

request.interceptors.response.use(
  res => {
    const body = res.data;
    // 统一信封 { code, message, data }
    if (body && typeof body === 'object' && !Array.isArray(body) && 'code' in body) {
      const { code, message, data } = body;
      if (code === 0) return data;
      if (code === 422) showFailToast(message || '参数错误');
      else showFailToast(message || '请求失败');
      return Promise.reject(new Error(message));
    }
    // 裸数组 / Laravel 分页器对象（无 code 字段，如 promotions/seckill）→ 直接透传，交给页面解析
    return body;
  },
  err => {
    if (err.response?.status === 401) {
      const user = useUserStore();
      user.logout();
      const current = router.currentRoute.value;
      // 只有当前页本身需要登录态才跳登录页。
      // 游客浏览公开页（商品详情/活动详情/首页等）时，页面里查收藏/记足迹这类
      // 次要登录接口返回 401，应静默忽略，不能把整页踢到登录页。
      if (current.meta?.auth && current.path !== '/login') {
        router.push({ path: '/login', query: { redirect: current.fullPath } });
        showFailToast('请先登录');
      }
    } else {
      showFailToast(err.message || '网络异常');
    }
    return Promise.reject(err);
  }
);

export default request;
