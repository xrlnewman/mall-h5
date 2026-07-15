// 对接 mall-system 的 C 端 API（53 个端点）
// 文档: https://gitee.com/xrlnewman/mall-system/blob/master/docs/MALL_API.md

import request from '@/utils/request';

// ============ 1. 认证 ============
export const authApi = {
  sendSmsCode: phone => request.post('/auth/sms-code', { phone }),
  smsLogin: (phone, code) => request.post('/auth/sms-login', { phone, code }),
  passwordLogin: (phone, password) => request.post('/auth/password-login', { phone, password }),
  me: () => request.get('/auth/me', { loading: false }),
  logout: () => request.post('/auth/logout'),
  updateProfile: data => request.put('/auth/profile', data),
};

// ============ 2. 首页 ============
export const homeApi = {
  index: () => request.get('/home'),
  recommended: params => request.get('/home/recommended', { params, loading: false }),
};

// ============ 3. 商品 ============
export const productApi = {
  list: params => request.get('/products', { params, loading: false }),
  detail: id => request.get(`/products/${id}`),
  stocks: id => request.get(`/products/${id}/stocks`, { loading: false }),
  reviews: (id, params) => request.get(`/products/${id}/reviews`, { params }),
  recommend: id => request.get(`/products/${id}/recommend`, { loading: false }),
  categories: () => request.get('/categories'),
};

// ============ 4. 店铺 ============
export const shopApi = {
  list: params => request.get('/shops', { params }),
  detail: id => request.get(`/shops/${id}`),
  products: (id, params) => request.get(`/shops/${id}/products`, { params }),
};

// ============ 5. 搜索 ============
export const searchApi = {
  search: params => request.get('/search', { params }),
  hot: () => request.get('/search/hot', { loading: false }),
  suggest: keyword => request.get('/search/suggest', { params: { keyword }, loading: false }),
  history: () => request.get('/search/history', { loading: false }),
  clearHistory: () => request.delete('/search/history'),
};

// ============ 6. 购物车 ============
export const cartApi = {
  list: () => request.get('/cart'),
  add: data => request.post('/cart', data),
  update: (id, data) => request.put(`/cart/${id}`, data),
  remove: id => request.delete(`/cart/${id}`),
  batchRemove: ids => request.post('/cart/batch-delete', { ids }),
};

// ============ 7. 地址 ============
export const addressApi = {
  list: () => request.get('/addresses'),
  create: data => request.post('/addresses', data),
  update: (id, data) => request.put(`/addresses/${id}`, data),
  remove: id => request.delete(`/addresses/${id}`),
};

// ============ 8. 收藏 ============
export const favoriteApi = {
  products: params => request.get('/favorites/products', { params }),
  shops: params => request.get('/favorites/shops', { params }),
  add: (type, id) => request.post('/favorites', { type, id }),
  remove: (type, id) => request.delete('/favorites', { data: { type, id } }),
  footprints: params => request.get('/footprints', { params }),
  clearFootprints: () => request.delete('/footprints'),
};

// ============ 9. 优惠券 ============
export const couponApi = {
  available: params => request.get('/coupons/available', { params }),
  mine: params => request.get('/coupons/mine', { params }),
  usable: params => request.get('/coupons/usable', { params }),
  claim: id => request.post(`/coupons/${id}/claim`),
};

// ============ 10. 订单 ============
export const orderApi = {
  preview: data => request.post('/checkout/preview', data),
  create: data => request.post('/orders', data),
  list: params => request.get('/orders', { params }),
  detail: id => request.get(`/orders/${id}`),
  pay: (id, method) => request.post(`/orders/${id}/pay`, { method }),
  confirm: id => request.post(`/orders/${id}/confirm`),
  cancel: (id, reason) => request.post(`/orders/${id}/cancel`, { reason }),
  logistics: id => request.get(`/orders/${id}/logistics`),
};

// ============ 11. 退款 ============
export const refundApi = {
  list: params => request.get('/refunds', { params }),
  detail: id => request.get(`/refunds/${id}`),
  create: data => request.post('/refunds', data),
  cancel: id => request.post(`/refunds/${id}/cancel`),
};

// ============ 12. 评价 ============
export const reviewApi = {
  mine: params => request.get('/reviews/mine', { params }),
  pending: params => request.get('/reviews/pending', { params }),
  create: data => request.post('/reviews', data),
};

// ============ 13. 消息 ============
export const messageApi = {
  list: params => request.get('/messages', { params }),
  unreadCounts: () => request.get('/messages/unread-counts', { loading: false }),
  markRead: id => request.post(`/messages/${id}/read`),
  markAllRead: () => request.post('/messages/mark-all-read'),
  remove: id => request.delete(`/messages/${id}`),
};

// ============ 14. 钱包 ============
export const walletApi = {
  summary: () => request.get('/wallet/summary', { loading: false }),
  balanceLogs: params => request.get('/wallet/balance-logs', { params }),
  pointLogs: params => request.get('/wallet/point-logs', { params }),
  recharge: data => request.post('/wallet/recharge', data),
};
