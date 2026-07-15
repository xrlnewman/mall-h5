<template>
  <div class="page">
    <van-nav-bar title="申请退款" left-arrow @click-left="$router.back()" class="nav" />

    <van-form @submit="submit" v-if="order">
      <!-- 订单信息 -->
      <div class="card">
        <div class="section-bar">订单信息</div>
        <div class="order-row">
          <span class="or-lab">订单编号</span>
          <span class="or-val mono">{{ order.order_no }}</span>
        </div>
        <div class="order-row">
          <span class="or-lab">订单金额</span>
          <span class="or-val red">¥{{ order.grand_total }}</span>
        </div>
      </div>

      <!-- 退款类型 -->
      <div class="card">
        <div class="section-bar">退款类型</div>
        <div class="type-row">
          <div
            v-for="t in types"
            :key="t.val"
            class="type-item"
            :class="{ active: form.type === t.val }"
            @click="form.type = t.val"
          >
            <van-icon :name="t.icon" />
            <span>{{ t.label }}</span>
          </div>
        </div>
      </div>

      <!-- 退款原因 -->
      <div class="card">
        <div class="section-bar">退款原因</div>
        <div class="reason-row">
          <span
            v-for="r in reasons"
            :key="r"
            class="reason-chip"
            :class="{ active: form.reason === r }"
            @click="form.reason = r"
          >{{ r }}</span>
        </div>
      </div>

      <!-- 详细说明 -->
      <div class="card form-card">
        <div class="section-bar">详细说明</div>
        <van-field
          v-model="form.description"
          type="textarea"
          rows="4"
          autosize
          placeholder="补充说明，方便商家更快处理（选填）"
          maxlength="200"
          show-word-limit
        />
      </div>

      <!-- 底栏 -->
      <div class="sticky-bar safe-bottom">
        <button type="submit" class="sb-btn" :disabled="!form.reason">
          提交申请
        </button>
      </div>
    </van-form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  NavBar as VanNavBar, Form as VanForm, Field as VanField,
  Icon as VanIcon, showSuccessToast,
} from 'vant';
import { orderApi, refundApi } from '@/api';

const route = useRoute(), router = useRouter();
const order = ref(null);
const form = ref({ type: 'refund_only', reason: '', description: '' });

const types = [
  { val: 'refund_only', label: '仅退款', icon: 'balance-pay' },
  { val: 'return_refund', label: '退货退款', icon: 'logistics' },
];

const reasons = [
  '质量问题', '不喜欢/不想要', '尺寸不合适',
  '商家发错货', '商品破损', '其他原因',
];

onMounted(async () => {
  order.value = await orderApi.detail(route.params.orderId);
});

async function submit() {
  const items = order.value.items.map(i => ({
    mall_order_item_id: i.id,
    quantity: i.quantity,
    refund_amount: i.amount,
  }));
  await refundApi.create({
    mall_order_id: order.value.id,
    ...form.value,
    items,
  });
  showSuccessToast('已提交');
  router.replace('/refunds');
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.nav { --van-nav-bar-background: #fff; }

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
  margin-bottom: 14px;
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

/* order info */
.order-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding: 5px 0;
}
.or-lab { color: var(--color-text-secondary); }
.or-val { color: var(--color-text-primary); }
.or-val.mono { font-family: ui-monospace, Menlo, monospace; }
.or-val.red { color: var(--color-primary); font-weight: 700; }

/* type */
.type-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.type-item {
  border: 1.5px solid #f0f0f0;
  border-radius: 10px;
  padding: 14px 6px;
  text-align: center;
  background: #fafafa;
  cursor: pointer;
  font-size: 13px;
  color: var(--color-text-regular);
  font-weight: 500;
  transition: all 0.15s;
}
.type-item :deep(.van-icon) {
  font-size: 22px;
  display: block;
  margin-bottom: 4px;
  color: var(--color-text-secondary);
}
.type-item.active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
}
.type-item.active :deep(.van-icon) { color: var(--color-primary); }

/* reason */
.reason-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.reason-chip {
  background: #fafafa;
  border: 1.5px solid #f0f0f0;
  color: var(--color-text-regular);
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s;
}
.reason-chip.active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-weight: 600;
}

/* form */
.form-card { padding: 6px 0; }
.form-card .section-bar { padding-left: 26px; margin: 12px 16px 6px; }
.form-card .section-bar::before { left: 16px; }
.form-card :deep(.van-field) { padding: 8px 16px 14px; }
.form-card :deep(.van-cell::after) { display: none; }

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
  height: 44px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
}
.sb-btn:disabled {
  background: #ccc;
  box-shadow: none;
  cursor: not-allowed;
}
</style>
