<template>
  <div class="page">
    <van-nav-bar title="我的订单" left-arrow @click-left="$router.back()" class="nav" />

    <van-tabs
      v-model:active="status"
      sticky
      @change="reload"
      line-width="20"
      line-height="3"
      class="ol-tabs"
    >
      <van-tab title="全部" name="" />
      <van-tab title="待付款" name="pending_pay" />
      <van-tab title="待发货" name="paid" />
      <van-tab title="待收货" name="shipped" />
      <van-tab title="已完成" name="completed" />
    </van-tabs>

    <Skeleton v-if="firstLoading" variant="order-list" :rows="4" />

    <van-pull-refresh v-else v-model="refreshing" @refresh="onRefresh">
    <van-list v-model:loading="loading" :finished="finished" @load="onLoad" finished-text="没有更多了" class="ol-list">
      <van-empty v-if="!list.length && finished" description="暂无订单" image-size="100" />

      <div
        v-for="o in list"
        :key="o.id"
        class="order-card"
        @click="$router.push(`/order/${o.id}`)"
      >
        <div class="oc-head">
          <span class="oc-shop">
            <van-icon name="shop-o" />
            {{ o.merchant?.name || '商城' }}
          </span>
          <span class="oc-status" :class="`s-${o.status}`">
            {{ statusText(o.status) }}
          </span>
        </div>

        <div v-for="item in o.items" :key="item.id" class="oc-item">
          <van-image :src="item.product_image" fit="cover" class="oc-img" />
          <div class="oc-item-info">
            <div class="oc-item-name">{{ item.product_name }}</div>
            <div class="oc-item-bottom">
              <span class="oc-item-price">¥{{ Number(item.unit_price || 0).toFixed(2) }}</span>
              <span class="oc-item-num">×{{ item.quantity }}</span>
            </div>
          </div>
        </div>

        <div class="oc-foot">
          <span class="oc-foot-info">
            共 <b>{{ o.items?.length || 0 }}</b> 件，实付
          </span>
          <span class="oc-foot-price">¥{{ o.grand_total }}</span>
        </div>

        <div class="oc-actions">
          <template v-if="o.status === 'pending_pay'">
            <button class="btn-line" @click.stop="cancel(o)">取消订单</button>
            <button class="btn-primary" @click.stop="$router.push(`/pay/${o.id}`)">去支付</button>
          </template>
          <template v-else-if="o.status === 'shipped'">
            <button class="btn-line" @click.stop="$router.push(`/order/${o.id}`)">查物流</button>
            <button class="btn-primary" @click.stop="confirm(o)">确认收货</button>
          </template>
          <template v-else-if="o.status === 'completed'">
            <button class="btn-line" @click.stop="$router.push(`/refund/apply/${o.id}`)">申请售后</button>
            <button class="btn-primary" @click.stop="rebuy(o)">再次购买</button>
          </template>
        </div>
      </div>
    </van-list>
    </van-pull-refresh>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  NavBar as VanNavBar, Tabs as VanTabs, Tab as VanTab, List as VanList,
  Image as VanImage, Icon as VanIcon, Empty as VanEmpty, PullRefresh as VanPullRefresh,
  showConfirmDialog, showSuccessToast,
} from 'vant';
import Skeleton from '@/components/Skeleton.vue';
import { orderApi } from '@/api';

const route = useRoute();
const router = useRouter();
const status = ref(route.query.status || '');
const list = ref([]);
const loading = ref(false);
const finished = ref(false);
const firstLoading = ref(true);
const refreshing = ref(false);
const page = ref(0);

function reload() { list.value = []; page.value = 0; finished.value = false; firstLoading.value = true; onLoad(); }
async function onLoad() {
  loading.value = true;
  page.value++;
  try {
    const res = await orderApi.list({ page: page.value, per_page: 10, status: status.value });
    list.value.push(...(res?.data || []));
    if (!res?.data?.length || (res.current_page != null && res.current_page >= res.last_page)) {
      finished.value = true;
    }
  } catch {
    finished.value = true;
  } finally {
    loading.value = false;
    firstLoading.value = false;
  }
}
async function onRefresh() {
  list.value = []; page.value = 0; finished.value = false;
  await onLoad();
  refreshing.value = false;
}
async function confirm(o) {
  await showConfirmDialog({ message: '确认已收到货？' });
  await orderApi.confirm(o.id);
  showSuccessToast('已完成');
  reload();
}
async function cancel(o) {
  await showConfirmDialog({ title: '取消订单', message: '确定要取消该订单吗？' });
  await orderApi.cancel(o.id, '用户取消');
  showSuccessToast('订单已取消');
  reload();
}
function rebuy(o) {
  const pid = o.items?.[0]?.product_id;
  // 订单项含 product_id 则直达商品详情,否则回订单详情(始终为有效路由)
  router.push(pid ? `/product/${pid}` : `/order/${o.id}`);
}
function statusText(s) {
  return {
    pending_pay: '待付款', paid: '待发货', shipped: '待收货',
    completed: '已完成', cancelled: '已取消', refunded: '已退款',
  }[s] || s;
}
onMounted(reload);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }
.ol-tabs { background: #fff; }

.ol-list { padding: 12px 12px 4px; }

.order-card {
  background: #fff;
  border-radius: 14px;
  padding: 14px;
  box-shadow: var(--shadow-card);
  margin-bottom: 12px;
  cursor: pointer;
  transition: transform 0.15s;
}
.order-card:active { transform: scale(0.99); }

.oc-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 10px;
  border-bottom: 1px dashed #f2f2f2;
}
.oc-shop {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-primary);
}
.oc-shop :deep(.van-icon) { color: var(--color-primary); }
.oc-status {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 4px;
}
.oc-status.s-pending_pay { color: var(--color-primary); background: var(--color-primary-light); }
.oc-status.s-paid { color: var(--color-orange); background: var(--color-orange-soft); }
.oc-status.s-shipped { color: #7367f0; background: #ede9ff; }
.oc-status.s-completed { color: var(--color-success); background: #e6f7ec; }
.oc-status.s-cancelled { color: var(--color-text-secondary); background: var(--color-bg); }
.oc-status.s-refunded { color: var(--color-orange); background: var(--color-orange-soft); }

.oc-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px dashed #f8f8f8;
}
.oc-item:last-of-type { border-bottom: 0; }
.oc-img {
  width: 60px;
  height: 60px;
  border-radius: 6px;
  background: #f5f5f5;
  flex-shrink: 0;
}
.oc-img :deep(img) { object-fit: cover; }
.oc-item-info { flex: 1; min-width: 0; }
.oc-item-name {
  font-size: 13px;
  line-height: 1.4;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.oc-item-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.oc-item-price { color: var(--color-primary); font-size: 14px; font-weight: 700; }
.oc-item-num { font-size: 12px; color: var(--color-text-secondary); }

.oc-foot {
  text-align: right;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #f2f2f2;
  font-size: 13px;
  color: var(--color-text-secondary);
}
.oc-foot-info b { color: var(--color-text-primary); padding: 0 1px; }
.oc-foot-price {
  margin-left: 6px;
  color: var(--color-primary);
  font-size: 17px;
  font-weight: 800;
}

.oc-actions {
  margin-top: 10px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.btn-line, .btn-primary {
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.btn-line {
  background: transparent;
  color: var(--color-text-regular);
  border: 1px solid var(--color-border);
}
.btn-primary {
  background: var(--grad-red);
  color: #fff;
  border: none;
  box-shadow: 0 2px 6px rgba(255, 77, 79, 0.25);
}
</style>
