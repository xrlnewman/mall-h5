<template>
  <div class="page">
    <!-- 渐变头部 -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-top">
        <span class="hero-title">我的</span>
        <div class="hero-icons">
          <van-icon name="setting-o" size="20" color="#fff" @click="$router.push('/messages')" />
          <van-icon name="chat-o" size="20" color="#fff" @click="$router.push('/messages')" />
        </div>
      </div>

      <div class="user-row">
        <div class="avatar-wrap">
          <van-image
            round
            width="72"
            height="72"
            :src="user.info?.avatar || 'https://picsum.photos/seed/me/200/200'"
          />
          <span v-if="user.info" class="level-badge">VIP{{ user.info.level_id || 1 }}</span>
        </div>
        <div v-if="user.info" class="user-info">
          <div class="nickname">{{ user.info.nickname || '会员' }}</div>
          <div class="phone">{{ maskPhone(user.info.phone) }}</div>
        </div>
        <div v-else class="user-info">
          <div class="nickname">未登录</div>
          <div class="phone" @click="$router.push('/login')">点此登录 →</div>
        </div>
      </div>

      <!-- 三大数据卡 -->
      <div class="stats">
        <div class="stat-item" @click="$router.push('/points-mall')">
          <div class="stat-num">{{ user.info?.points || 0 }}</div>
          <div class="stat-label">积分</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item" @click="$router.push('/wallet')">
          <div class="stat-num">¥{{ Number(user.info?.balance || 0).toFixed(2) }}</div>
          <div class="stat-label">余额</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-num">{{ user.info?.growth || 0 }}</div>
          <div class="stat-label">成长值</div>
        </div>
      </div>
    </div>

    <!-- 订单中心 -->
    <div class="block">
      <div class="block-head">
        <span class="block-title">我的订单</span>
        <span class="block-more" @click="$router.push('/orders')">查看全部 ›</span>
      </div>
      <div class="order-row">
        <div class="order-item" @click="$router.push({ path: '/orders', query: { status: 'pending_pay' } })">
          <div class="oi-icon-wrap">
            <van-icon name="balance-pay" size="26" color="#ff4d4f" />
            <span v-if="user.info?.pending_pay_count" class="oi-badge">{{ user.info.pending_pay_count }}</span>
          </div>
          <div class="oi-label">待付款</div>
        </div>
        <div class="order-item" @click="$router.push({ path: '/orders', query: { status: 'paid' } })">
          <div class="oi-icon-wrap">
            <van-icon name="logistics" size="26" color="#ff7a45" />
          </div>
          <div class="oi-label">待发货</div>
        </div>
        <div class="order-item" @click="$router.push({ path: '/orders', query: { status: 'shipped' } })">
          <div class="oi-icon-wrap">
            <van-icon name="gift-o" size="26" color="#ffb800" />
          </div>
          <div class="oi-label">待收货</div>
        </div>
        <div class="order-item" @click="$router.push('/reviews')">
          <div class="oi-icon-wrap">
            <van-icon name="comment-o" size="26" color="#52c41a" />
          </div>
          <div class="oi-label">待评价</div>
        </div>
        <div class="order-item" @click="$router.push('/refunds')">
          <div class="oi-icon-wrap">
            <van-icon name="after-sale" size="26" color="#7367f0" />
          </div>
          <div class="oi-label">退款/售后</div>
        </div>
      </div>
    </div>

    <!-- 我的工具 -->
    <div class="block">
      <div class="block-head">
        <span class="block-title">我的工具</span>
      </div>
      <div class="tools-grid">
        <div v-for="t in tools" :key="t.label" class="tool-item" @click="go(t.to)">
          <div class="tool-icon" :style="{ background: t.bg }">
            <van-icon :name="t.icon" size="20" color="#fff" />
          </div>
          <span class="tool-label">{{ t.label }}</span>
        </div>
      </div>
    </div>

    <div v-if="user.token" class="logout-wrap">
      <button class="btn-logout" @click="logout">退出登录</button>
    </div>

    <TabBar />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Image as VanImage, Icon as VanIcon, showConfirmDialog,
} from 'vant';
import TabBar from '@/components/TabBar.vue';
import { useUserStore } from '@/stores/user';

const user = useUserStore();
const router = useRouter();

const tools = [
  { label: '收货地址', icon: 'location-o', bg: 'linear-gradient(135deg,#ff4d4f,#ff7a45)', to: '/addresses' },
  { label: '我的收藏', icon: 'like-o', bg: 'linear-gradient(135deg,#ff7a8a,#ff4d6d)', to: '/favorites' },
  { label: '浏览足迹', icon: 'underway-o', bg: 'linear-gradient(135deg,#7367f0,#9b8aff)', to: '/footprints' },
  { label: '优惠券', icon: 'coupon-o', bg: 'linear-gradient(135deg,#ff7a45,#ffb800)', to: '/coupons' },
  { label: '积分商城', icon: 'gift-o', bg: 'linear-gradient(135deg,#ffb800,#ff9d24)', to: '/points-mall' },
  { label: '我的钱包', icon: 'balance-o', bg: 'linear-gradient(135deg,#52c41a,#2dd4a0)', to: '/wallet' },
  { label: '客服中心', icon: 'service-o', bg: 'linear-gradient(135deg,#1989fa,#5cabff)', to: '/messages' },
  { label: '邀请好友', icon: 'friends-o', bg: 'linear-gradient(135deg,#ff4d6d,#ff7eb5)', to: '/my/invitations' },
  { label: '分销中心', icon: 'medal-o', bg: 'linear-gradient(135deg,#d9363e,#ff5e62)', to: '/distributor' },
  { label: '发票管理', icon: 'records-o', bg: 'linear-gradient(135deg,#8a8f99,#bbc1cc)', to: '/invoices' },
];

onMounted(() => { if (user.token) user.fetchMe().catch(() => {}); });

function go(path) {
  if (!user.token && path !== '/messages') {
    router.push('/login');
    return;
  }
  router.push(path);
}

function maskPhone(p) {
  if (!p) return '';
  const s = String(p);
  if (s.length < 7) return s;
  return s.slice(0, 3) + '****' + s.slice(-4);
}

async function logout() {
  try { await showConfirmDialog({ message: '确定退出登录？' }); } catch { return; }
  user.logout();
  router.replace('/home');
}
</script>

<style scoped>
.page {
  padding-bottom: 70px;
  min-height: 100vh;
  background: var(--color-bg);
}

/* 头部 */
.hero {
  position: relative;
  padding: calc(env(safe-area-inset-top, 0px) + 14px) 16px 70px;
  color: #fff;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 60%, #ff9d24 100%);
  z-index: 0;
}
.hero-bg::before,
.hero-bg::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
}
.hero-bg::before { width: 240px; height: 240px; top: -120px; right: -80px; }
.hero-bg::after { width: 160px; height: 160px; bottom: -60px; left: -40px; background: rgba(255, 255, 255, 0.08); }

.hero-top, .user-row, .stats {
  position: relative;
  z-index: 1;
}
.hero-top { display: flex; justify-content: space-between; align-items: center; padding-bottom: 16px; }
.hero-title { font-size: 17px; font-weight: 700; }
.hero-icons { display: flex; gap: 14px; }

.user-row { display: flex; align-items: center; gap: 14px; }
.avatar-wrap { position: relative; }
.avatar-wrap :deep(.van-image) {
  border: 3px solid #fff;
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.level-badge {
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #ffd700, #ffb800);
  color: #6d4900;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 8px;
  border-radius: 999px;
  border: 2px solid #fff;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
}
.user-info { flex: 1; }
.nickname { font-size: 18px; font-weight: 700; }
.phone { font-size: 12px; opacity: 0.92; margin-top: 4px; }

/* 数据卡 */
.stats {
  margin-top: 18px;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 14px;
  padding: 14px 10px;
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
.stat-item { flex: 1; text-align: center; cursor: pointer; }
.stat-num { font-size: 22px; font-weight: 800; color: #fff; line-height: 1.2; }
.stat-label { font-size: 12px; color: rgba(255, 255, 255, 0.9); margin-top: 4px; }
.stat-divider { width: 1px; height: 24px; background: rgba(255, 255, 255, 0.3); }

/* 区块 */
.block {
  background: #fff;
  margin: -36px 12px 12px;
  border-radius: 14px;
  padding: 14px 14px 16px;
  box-shadow: var(--shadow-card);
  position: relative;
  z-index: 2;
}
.block + .block { margin-top: 12px; }
.block-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.block-title { font-size: 15px; font-weight: 700; color: var(--color-text-primary); position: relative; padding-left: 10px; }
.block-title::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 14px;
  border-radius: 2px;
  background: var(--grad-red);
}
.block-more { font-size: 12px; color: var(--color-text-secondary); }

/* 订单 */
.order-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
.order-item {
  text-align: center;
  padding: 8px 0;
  cursor: pointer;
}
.oi-icon-wrap { position: relative; display: inline-block; }
.oi-badge {
  position: absolute;
  top: -4px;
  right: -8px;
  background: var(--color-primary);
  color: #fff;
  font-size: 10px;
  min-width: 16px;
  height: 16px;
  border-radius: 999px;
  padding: 0 4px;
  line-height: 16px;
  font-weight: 600;
}
.oi-label { font-size: 12px; color: var(--color-text-regular); margin-top: 4px; }

/* 工具 */
.tools-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px 4px; }
.tool-item {
  text-align: center;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.tool-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
}
.tool-label { font-size: 12px; color: var(--color-text-regular); }

/* 退出按钮 */
.logout-wrap { padding: 12px 16px 0; }
.btn-logout {
  width: 100%;
  height: 44px;
  border-radius: 999px;
  border: 1px solid var(--color-primary);
  background: #fff;
  color: var(--color-primary);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
</style>
