<template>
  <div class="page" v-if="order">
    <van-nav-bar title="订单详情" left-arrow @click-left="$router.back()" class="nav" />

    <!-- 状态 banner -->
    <div class="status-banner" :class="`s-${order.status}`">
      <div class="sb-bg">
        <span class="sb-c sb-c1"></span>
        <span class="sb-c sb-c2"></span>
      </div>
      <div class="sb-inner">
        <div class="sb-icon">
          <van-icon :name="statusIcon(order.status)" size="36" />
        </div>
        <div class="sb-text">
          <div class="sb-title">{{ statusText(order.status) }}</div>
          <div class="sb-sub">{{ statusSub(order.status) }}</div>
        </div>
      </div>
    </div>

    <!-- 收货地址 -->
    <div class="card addr-card">
      <div class="addr-decoration"></div>
      <div class="addr-icon">
        <van-icon name="location" />
      </div>
      <div class="addr-text">
        <div class="addr-line1">
          <span class="addr-name">{{ order.ship_name }}</span>
          <span class="addr-phone">{{ order.ship_phone }}</span>
        </div>
        <div class="addr-line2">
          {{ order.ship_province }}{{ order.ship_city }}{{ order.ship_district }}{{ order.ship_detail }}
        </div>
      </div>
    </div>

    <!-- 商品列表 -->
    <div class="card item-card">
      <div class="section-bar">商品清单</div>
      <div v-for="item in order.items" :key="item.id" class="item-row">
        <van-image :src="item.product_image" fit="cover" class="item-img" />
        <div class="item-info">
          <div class="item-name">{{ item.product_name }}</div>
          <div class="item-bottom">
            <span class="item-price">¥{{ Number(item.unit_price || 0).toFixed(2) }}</span>
            <span class="item-num">×{{ item.quantity }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 金额明细 -->
    <div class="card">
      <div class="section-bar">金额明细</div>
      <div class="amt-row">
        <span class="amt-lab">商品总价</span>
        <span class="amt-val">¥{{ order.items_amount }}</span>
      </div>
      <div v-if="+order.coupon_amount > 0" class="amt-row">
        <span class="amt-lab">优惠券</span>
        <span class="amt-val red">-¥{{ order.coupon_amount }}</span>
      </div>
      <div class="amt-row total">
        <span class="amt-lab">实付金额</span>
        <span class="amt-val total-val">¥{{ order.grand_total }}</span>
      </div>
    </div>

    <!-- 订单信息 -->
    <div class="card">
      <div class="section-bar">订单信息</div>
      <div class="info-row">
        <span class="info-lab">订单编号</span>
        <span class="info-val mono">{{ order.order_no }}</span>
      </div>
      <div class="info-row">
        <span class="info-lab">下单时间</span>
        <span class="info-val">{{ order.created_at }}</span>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div v-if="order.status === 'pending_pay'" class="sticky-bar safe-bottom">
      <button class="btn-secondary" @click="cancel">取消订单</button>
      <button class="btn-primary" @click="$router.push(`/pay/${order.id}`)">
        立即支付
      </button>
    </div>
    <div v-else-if="order.status === 'shipped'" class="sticky-bar safe-bottom">
      <button class="btn-secondary" @click="$router.push(`/order/${order.id}#logistics`)">
        查看物流
      </button>
      <button class="btn-primary" @click="confirm">确认收货</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { NavBar as VanNavBar, Image as VanImage, Icon as VanIcon, showSuccessToast, showConfirmDialog } from 'vant';
import { orderApi } from '@/api';

const route = useRoute(), router = useRouter();
const order = ref(null);

onMounted(async () => { order.value = await orderApi.detail(route.params.id); });

async function confirm() {
  await showConfirmDialog({ message: '确认已收到货？' });
  await orderApi.confirm(order.value.id);
  showSuccessToast('已完成');
  router.replace('/orders');
}
async function cancel() {
  await showConfirmDialog({ title: '取消订单', message: '确定要取消该订单吗？' });
  await orderApi.cancel(order.value.id, '用户取消');
  showSuccessToast('订单已取消');
  router.replace('/orders');
}

function statusText(s) {
  return {
    pending_pay: '等待付款',
    paid: '等待发货',
    shipped: '等待收货',
    completed: '交易完成',
    cancelled: '已取消',
    refunded: '已退款',
  }[s] || s;
}
function statusSub(s) {
  return {
    pending_pay: '请尽快完成付款',
    paid: '商家正在打包发货',
    shipped: '商品已发出，注意查收',
    completed: '感谢您的购买',
    cancelled: '订单已关闭',
    refunded: '退款已到账',
  }[s] || '';
}
function statusIcon(s) {
  return {
    pending_pay: 'balance-pay',
    paid: 'logistics',
    shipped: 'gift-o',
    completed: 'success',
    cancelled: 'cross',
    refunded: 'after-sale',
  }[s] || 'orders-o';
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.nav { --van-nav-bar-background: #fff; }

/* status banner */
.status-banner {
  position: relative;
  margin: 12px;
  border-radius: 16px;
  overflow: hidden;
  color: #fff;
  box-shadow: var(--shadow-banner);
}
.s-pending_pay { background: linear-gradient(135deg, #ff4d4f, #ff7a45); }
.s-paid { background: linear-gradient(135deg, #ff9d24, #ffb800); }
.s-shipped { background: linear-gradient(135deg, #7367f0, #5cabff); }
.s-completed { background: linear-gradient(135deg, #07c160, #2dd4a0); }
.s-cancelled { background: linear-gradient(135deg, #8a8f99, #c8c9cc); }
.s-refunded { background: linear-gradient(135deg, #ff9d24, #ff7a45); }

.sb-bg { position: absolute; inset: 0; pointer-events: none; }
.sb-c { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.13); }
.sb-c1 { width: 160px; height: 160px; top: -80px; right: -50px; }
.sb-c2 { width: 110px; height: 110px; bottom: -50px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.sb-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 18px;
}
.sb-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.18);
  border: 2px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.sb-text { flex: 1; }
.sb-title { font-size: 19px; font-weight: 800; }
.sb-sub { font-size: 12px; opacity: 0.92; margin-top: 2px; }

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

/* addr */
.addr-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  overflow: hidden;
}
.addr-decoration {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 6px;
  background: repeating-linear-gradient(
    -45deg,
    #ff4d4f 0,
    #ff4d4f 8px,
    #ff7a45 8px,
    #ff7a45 16px,
    #ffb800 16px,
    #ffb800 24px,
    #ff7a45 24px,
    #ff7a45 32px
  );
}
.addr-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--grad-red);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
.addr-text { flex: 1; min-width: 0; }
.addr-line1 {
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.addr-phone { font-size: 13px; font-weight: 500; color: var(--color-text-regular); }
.addr-line2 {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  line-height: 1.5;
}

/* item */
.item-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.item-row:last-child { border-bottom: 0; }
.item-img {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  background: #f5f5f5;
  flex-shrink: 0;
}
.item-img :deep(img) { object-fit: cover; }
.item-info { flex: 1; min-width: 0; }
.item-name {
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.item-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.item-price {
  color: var(--color-primary);
  font-weight: 700;
  font-size: 15px;
}
.item-num {
  font-size: 13px;
  color: var(--color-text-secondary);
}

/* amt */
.amt-row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  padding: 6px 0;
}
.amt-lab { color: var(--color-text-secondary); }
.amt-val { color: var(--color-text-primary); font-weight: 500; }
.amt-val.red { color: var(--color-primary); }
.amt-row.total {
  margin-top: 6px;
  padding-top: 12px;
  border-top: 1px solid #f2f2f2;
}
.amt-row.total .amt-lab { color: var(--color-text-primary); font-weight: 600; }
.total-val {
  color: var(--color-primary);
  font-size: 20px;
  font-weight: 800;
}

/* info */
.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  padding: 6px 0;
}
.info-lab { color: var(--color-text-secondary); }
.info-val { color: var(--color-text-primary); }
.info-val.mono { font-family: ui-monospace, Menlo, monospace; }

/* sticky-bar */
.sticky-bar {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  gap: 10px;
}
.btn-secondary, .btn-primary {
  height: 40px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  padding: 0 22px;
}
.btn-secondary {
  background: #fff;
  border: 1px solid var(--color-border);
  color: var(--color-text-regular);
}
.btn-primary {
  border: none;
  background: var(--grad-red);
  color: #fff;
  flex: 1;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
}
</style>
