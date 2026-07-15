<template>
  <div class="page" v-if="order">
    <van-nav-bar title="收银台" left-arrow @click-left="$router.back()" class="nav" />

    <!-- 金额 banner -->
    <div class="amount-banner">
      <div class="ab-bg">
        <span class="ab-c ab-c1"></span>
        <span class="ab-c ab-c2"></span>
      </div>
      <div class="ab-inner">
        <div class="ab-label">应付金额</div>
        <div class="ab-amount">
          <span class="yen">¥</span>{{ order.grand_total }}
        </div>
        <div class="ab-order">订单号 {{ order.order_no }}</div>
      </div>
    </div>

    <!-- 支付方式 -->
    <div class="card">
      <div class="section-bar">选择支付方式</div>
      <div
        v-for="m in methods"
        :key="m.val"
        class="pay-item"
        :class="{ active: method === m.val }"
        @click="method = m.val"
      >
        <div class="pay-icon" :class="m.val">
          <van-icon :name="m.icon" />
        </div>
        <div class="pay-info">
          <div class="pay-name">{{ m.label }}</div>
          <div class="pay-sub">{{ m.sub }}</div>
        </div>
        <div class="pay-radio">
          <span v-if="method === m.val" class="pr-dot"></span>
        </div>
      </div>
    </div>

    <!-- 提示 -->
    <div class="tip-card">
      <van-icon name="shield-success" />
      <span>商城提供 100% 资金安全保障</span>
    </div>

    <!-- sticky 底栏 -->
    <div class="sticky-bar safe-bottom">
      <button
        class="sb-btn"
        :disabled="loading"
        @click="pay"
      >
        <van-loading v-if="loading" size="18" color="#fff" />
        <span v-else>立即支付 ¥{{ order.grand_total }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  NavBar as VanNavBar, Icon as VanIcon, Loading as VanLoading,
  showSuccessToast,
} from 'vant';
import { orderApi } from '@/api';

const route = useRoute(), router = useRouter();
const order = ref(null);
const method = ref('wechat');
const loading = ref(false);

const methods = [
  { val: 'wechat', label: '微信支付', icon: 'wechat-pay', sub: '推荐使用' },
  { val: 'alipay', label: '支付宝', icon: 'alipay', sub: '可使用余额或花呗' },
  { val: 'balance', label: '余额支付', icon: 'balance-o', sub: '账户余额支付' },
];

onMounted(async () => { order.value = await orderApi.detail(route.params.id); });

async function pay() {
  loading.value = true;
  try {
    const res = await orderApi.pay(order.value.id, method.value);
    loading.value = false;
    if (method.value === 'balance') {
      showSuccessToast('支付成功');
      router.replace(`/order/${order.value.id}`);
    } else {
      showSuccessToast('请在弹起的支付窗口完成支付');
    }
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.nav { --van-nav-bar-background: #fff; }

/* amount banner */
.amount-banner {
  position: relative;
  margin: 12px;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 100%);
  color: #fff;
  box-shadow: 0 8px 22px rgba(255, 77, 79, 0.3);
}
.ab-bg { position: absolute; inset: 0; pointer-events: none; }
.ab-c { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.13); }
.ab-c1 { width: 200px; height: 200px; top: -100px; right: -70px; }
.ab-c2 { width: 130px; height: 130px; bottom: -60px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.ab-inner {
  position: relative;
  z-index: 1;
  padding: 24px 18px;
  text-align: center;
}
.ab-label { font-size: 13px; opacity: 0.92; }
.ab-amount {
  font-size: 46px;
  font-weight: 800;
  margin: 8px 0 4px;
  letter-spacing: -1px;
  line-height: 1.1;
}
.yen { font-size: 22px; font-weight: 600; margin-right: 2px; }
.ab-order {
  font-size: 11px;
  opacity: 0.88;
  font-family: ui-monospace, Menlo, monospace;
}

/* card */
.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 16px;
  box-shadow: var(--shadow-card);
}
.section-bar {
  font-size: 14px;
  font-weight: 700;
  padding-left: 10px;
  position: relative;
  margin-bottom: 12px;
}
.section-bar::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 13px;
  border-radius: 2px;
  background: var(--grad-red);
}

/* pay item */
.pay-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 12px;
  border: 1.5px solid #f0f0f0;
  border-radius: 12px;
  margin-bottom: 10px;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.15s;
}
.pay-item:last-child { margin-bottom: 0; }
.pay-item.active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}
.pay-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
.pay-icon.wechat { background: linear-gradient(135deg, #1aad19, #07c160); }
.pay-icon.alipay { background: linear-gradient(135deg, #1989fa, #5cabff); }
.pay-icon.balance { background: var(--grad-red); }
.pay-info { flex: 1; }
.pay-name { font-size: 14px; font-weight: 600; }
.pay-sub { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
.pay-radio {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid #ccc;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pay-item.active .pay-radio { border-color: var(--color-primary); }
.pr-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--color-primary);
}

/* tip */
.tip-card {
  margin: 12px;
  padding: 10px 14px;
  background: #f0f9ff;
  border-radius: 10px;
  font-size: 12px;
  color: var(--color-link);
  display: flex;
  align-items: center;
  gap: 4px;
  justify-content: center;
}

/* sticky bar */
.sticky-bar {
  display: flex;
  padding: 10px 16px;
}
.sb-btn {
  flex: 1;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  height: 46px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.32);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.sb-btn:disabled { opacity: 0.85; cursor: not-allowed; }
</style>
