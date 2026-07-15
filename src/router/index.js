import { createRouter, createWebHashHistory } from 'vue-router';
import { useUserStore } from '@/stores/user';

const routes = [
  { path: '/', redirect: '/home' },

  // 主 tabbar 页
  { path: '/home', component: () => import('@/views/Home.vue'), meta: { title: '首页', tab: 'home' } },
  { path: '/category', component: () => import('@/views/Category.vue'), meta: { title: '分类', tab: 'category' } },
  { path: '/cart', component: () => import('@/views/Cart.vue'), meta: { title: '购物车', tab: 'cart', auth: true } },
  { path: '/profile', component: () => import('@/views/Profile.vue'), meta: { title: '我的', tab: 'profile' } },

  // 商品
  { path: '/products', component: () => import('@/views/ProductList.vue'), meta: { title: '商品列表' } },
  { path: '/product/:id', component: () => import('@/views/ProductDetail.vue'), meta: { title: '商品详情' } },
  { path: '/search', component: () => import('@/views/Search.vue'), meta: { title: '搜索' } },

  // 店铺
  { path: '/shop/:id', component: () => import('@/views/Shop.vue'), meta: { title: '店铺' } },

  // 订单
  { path: '/checkout', component: () => import('@/views/Checkout.vue'), meta: { title: '确认订单', auth: true } },
  { path: '/orders', component: () => import('@/views/OrderList.vue'), meta: { title: '我的订单', auth: true } },
  { path: '/order/:id', component: () => import('@/views/OrderDetail.vue'), meta: { title: '订单详情', auth: true } },
  { path: '/pay/:id', component: () => import('@/views/Pay.vue'), meta: { title: '收银台', auth: true } },

  // 售后
  { path: '/refunds', component: () => import('@/views/RefundList.vue'), meta: { title: '退款/售后', auth: true } },
  { path: '/refund/apply/:orderId', component: () => import('@/views/RefundApply.vue'), meta: { title: '申请退款', auth: true } },

  // 我的
  { path: '/addresses', component: () => import('@/views/AddressList.vue'), meta: { title: '收货地址', auth: true } },
  { path: '/address/edit/:id?', component: () => import('@/views/AddressEdit.vue'), meta: { title: '编辑地址', auth: true } },
  { path: '/favorites', component: () => import('@/views/Favorites.vue'), meta: { title: '我的收藏', auth: true } },
  { path: '/coupons', component: () => import('@/views/Coupons.vue'), meta: { title: '我的优惠券', auth: true } },
  { path: '/coupons/center', component: () => import('@/views/CouponCenter.vue'), meta: { title: '领券中心' } },
  { path: '/messages', component: () => import('@/views/Messages.vue'), meta: { title: '消息', auth: true } },
  { path: '/wallet', component: () => import('@/views/Wallet.vue'), meta: { title: '我的钱包', auth: true } },
  { path: '/reviews', component: () => import('@/views/Reviews.vue'), meta: { title: '我的评价', auth: true } },
  { path: '/footprints', component: () => import('@/views/Footprints.vue'), meta: { title: '浏览足迹', auth: true } },

  // 营销活动
  { path: '/seckill', name: 'seckill-list', component: () => import('@/views/Seckill.vue'), meta: { title: '秒杀', auth: true } },
  { path: '/seckill/:id', name: 'seckill-detail', component: () => import('@/views/SeckillDetail.vue'), meta: { title: '秒杀详情', auth: true } },
  { path: '/group-buy', name: 'group-buy-list', component: () => import('@/views/GroupBuyList.vue'), meta: { title: '拼团', auth: true } },
  { path: '/group-buy/:id', name: 'group-buy-detail', component: () => import('@/views/GroupBuyDetail.vue'), meta: { title: '拼团详情', auth: true } },
  { path: '/bargain', name: 'bargain-list', component: () => import('@/views/BargainList.vue'), meta: { title: '砍价', auth: true } },
  { path: '/bargain/:id', name: 'bargain-detail', component: () => import('@/views/BargainDetail.vue'), meta: { title: '砍价详情', auth: true } },
  { path: '/sign-in', name: 'sign-in', component: () => import('@/views/SignIn.vue'), meta: { title: '签到', auth: true } },
  { path: '/member', name: 'member-center', component: () => import('@/views/MemberCenter.vue'), meta: { title: '会员中心', auth: true } },
  { path: '/distributor', name: 'distributor', component: () => import('@/views/Distributor.vue'), meta: { title: '分销中心', auth: true } },
  { path: '/recharge', name: 'recharge', component: () => import('@/views/Recharge.vue'), meta: { title: '充值', auth: true } },
  { path: '/invoices', name: 'invoices', component: () => import('@/views/InvoiceList.vue'), meta: { title: '发票管理', auth: true } },
  { path: '/invoice/apply/:orderId', name: 'invoice-apply', component: () => import('@/views/InvoiceApply.vue'), meta: { title: '申请发票', auth: true } },
  { path: '/lottery/:id', name: 'lottery-detail', component: () => import('@/views/Lottery.vue'), meta: { title: '抽奖', auth: true } },
  { path: '/my/invitations', name: 'my-invitations', component: () => import('@/views/MyInvitations.vue'), meta: { title: '我的邀请', auth: true } },
  { path: '/points-mall', name: 'points-mall', component: () => import('@/views/PointsMall.vue'), meta: { title: '积分商城', auth: true } },
  { path: '/im/chat', name: 'im-chat', component: () => import('@/views/ImChat.vue'), meta: { title: '客服', auth: true } },

  // 登录
  { path: '/login', component: () => import('@/views/Login.vue'), meta: { title: '登录' } },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - Mall 商城` : 'Mall 商城';
  if (to.meta.auth) {
    const user = useUserStore();
    if (!user.token) {
      return next({ path: '/login', query: { redirect: to.fullPath } });
    }
  }
  next();
});

export default router;
