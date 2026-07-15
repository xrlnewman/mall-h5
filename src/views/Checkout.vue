<template>
  <div class="page" v-if="preview">
    <van-nav-bar title="确认订单" left-arrow @click-left="$router.back()" class="nav" />

    <!-- 地址 -->
    <div v-if="!preview.address" class="addr-empty" @click="$router.push('/address/edit')">
      <div class="ae-icon"><van-icon name="location-o" /></div>
      <div class="ae-text">
        <div class="ae-title">请选择收货地址</div>
        <div class="ae-sub">点击此处添加新地址</div>
      </div>
      <van-icon name="arrow" class="ae-arrow" />
    </div>
    <div v-else class="addr-card" @click="$router.push('/addresses')">
      <div class="addr-decoration"></div>
      <div class="addr-icon"><van-icon name="location" /></div>
      <div class="addr-text">
        <div class="addr-line1">
          <span class="addr-name">{{ preview.address.name }}</span>
          <span class="addr-phone">{{ preview.address.phone }}</span>
        </div>
        <div class="addr-line2">
          {{ preview.address.province }}{{ preview.address.city }}{{ preview.address.district }}{{ preview.address.detail }}
        </div>
      </div>
      <van-icon name="arrow" class="addr-arrow" />
    </div>

    <!-- 商户分组 -->
    <div v-for="mo in preview.merchant_orders" :key="mo.merchant_id" class="merchant-card">
      <div class="merchant-head">
        <van-icon name="shop-o" />
        <span class="m-name">{{ mo.merchant_name }}</span>
      </div>
      <div v-for="item in mo.items" :key="item.id" class="m-item">
        <van-image :src="item.product_image" fit="cover" class="m-img" />
        <div class="m-info">
          <div class="m-name-txt">{{ item.product_name }}</div>
          <div class="m-bottom">
            <span class="m-price">¥{{ Number(item.unit_price).toFixed(2) }}</span>
            <span class="m-num">×{{ item.quantity }}</span>
          </div>
        </div>
      </div>
      <div class="m-subtotal">
        <span>小计</span>
        <span class="m-subtotal-val">¥{{ mo.grand_total.toFixed(2) }}</span>
      </div>
    </div>

    <!-- 配送/优惠/备注 -->
    <div class="card">
      <div class="opt-row">
        <span class="opt-lab"><van-icon name="logistics" /> 配送方式</span>
        <span class="opt-val">普通快递</span>
      </div>
      <div class="opt-row">
        <span class="opt-lab"><van-icon name="coupon-o" /> 优惠券</span>
        <span class="opt-val muted">暂无可用</span>
      </div>
      <div class="opt-row">
        <span class="opt-lab"><van-icon name="edit" /> 备注</span>
        <input
          v-model="remark"
          placeholder="给商家留言（选填）"
          class="opt-input"
        />
      </div>
    </div>

    <!-- sticky 底栏 -->
    <div class="sticky-bar safe-bottom">
      <div class="sb-info">
        <div class="sb-lab">合计</div>
        <div class="sb-amt">¥{{ Number(preview.total_amount).toFixed(2) }}</div>
      </div>
      <button class="sb-btn" @click="submit">
        提交订单
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { NavBar as VanNavBar, Image as VanImage, Icon as VanIcon, showToast } from 'vant';
import { orderApi } from '@/api';

const route = useRoute();
const router = useRouter();
const preview = ref(null);
const remark = ref('');

function parseIds() {
  const raw = route.query.ids;
  if (!raw) return [];
  return String(raw).split(',').filter(Boolean).map(Number).filter(n => Number.isFinite(n) && n > 0);
}

onMounted(async () => {
  const ids = parseIds();
  if (!ids.length) {
    showToast('参数错误'); router.back(); return;
  }
  try {
    preview.value = await orderApi.preview({ cart_item_ids: ids });
  } catch (e) { showToast(e.message || '加载失败') }
});

async function submit() {
  if (!preview.value?.address) { showToast('请选择收货地址'); return; }
  const ids = parseIds();
  if (!ids.length) return showToast('参数错误');
  try {
    const orders = await orderApi.create({
      cart_item_ids: ids,
      address_id: preview.value.address.id,
      remark: remark.value,
    });
    const first = Array.isArray(orders) ? orders[0] : orders;
    if (!first?.id) return showToast('订单创建失败');
    router.replace(`/pay/${first.id}`);
  } catch (e) { showToast(e.message || '下单失败') }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.nav { --van-nav-bar-background: #fff; }

/* address empty */
.addr-empty {
  margin: 12px;
  background: #fff;
  border-radius: 14px;
  padding: 18px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: var(--shadow-card);
  border: 1px dashed #ffd6d7;
  cursor: pointer;
}
.ae-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fff5f5, #ffe7e7);
  color: var(--color-primary);
  font-size: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ae-text { flex: 1; }
.ae-title { font-size: 14px; font-weight: 600; color: var(--color-primary); }
.ae-sub { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
.ae-arrow { color: #ccc; }

/* addr-card */
.addr-card {
  position: relative;
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: var(--shadow-card);
  overflow: hidden;
  cursor: pointer;
}
.addr-decoration {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 4px;
  background: repeating-linear-gradient(
    -45deg,
    #ff4d4f 0, #ff4d4f 8px,
    #ff7a45 8px, #ff7a45 16px,
    #ffb800 16px, #ffb800 24px
  );
}
.addr-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--grad-red);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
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
.addr-phone { font-size: 13px; font-weight: 500; }
.addr-line2 {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  line-height: 1.5;
}
.addr-arrow { color: #ccc; }

/* merchant */
.merchant-card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 14px 16px;
  box-shadow: var(--shadow-card);
}
.merchant-head {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 700;
  color: var(--color-text-primary);
  padding-bottom: 12px;
  border-bottom: 1px dashed #f2f2f2;
}
.merchant-head :deep(.van-icon) { color: var(--color-primary); }
.m-name { font-weight: 700; }

.m-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.m-item:last-of-type { border-bottom: 0; }
.m-img {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  background: #f5f5f5;
  flex-shrink: 0;
}
.m-img :deep(img) { object-fit: cover; }
.m-info { flex: 1; min-width: 0; }
.m-name-txt {
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.m-bottom { display: flex; justify-content: space-between; align-items: center; }
.m-price {
  color: var(--color-primary);
  font-size: 15px;
  font-weight: 700;
}
.m-num { font-size: 13px; color: var(--color-text-secondary); }
.m-subtotal {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 6px;
  font-size: 13px;
  color: var(--color-text-secondary);
}
.m-subtotal-val {
  color: var(--color-primary);
  font-size: 16px;
  font-weight: 700;
}

/* card */
.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 6px 16px;
  box-shadow: var(--shadow-card);
}
.opt-row {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f6f8;
  font-size: 14px;
}
.opt-row:last-child { border-bottom: 0; }
.opt-lab {
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 80px;
}
.opt-val {
  flex: 1;
  text-align: right;
  color: var(--color-text-primary);
}
.opt-val.muted { color: var(--color-text-secondary); }
.opt-input {
  flex: 1;
  text-align: right;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 14px;
  color: var(--color-text-primary);
}

/* sticky-bar */
.sticky-bar {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  gap: 12px;
}
.sb-info { flex: 1; }
.sb-lab { font-size: 11px; color: var(--color-text-secondary); }
.sb-amt {
  font-size: 22px;
  font-weight: 800;
  color: var(--color-primary);
  line-height: 1.1;
  margin-top: 2px;
}
.sb-btn {
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  height: 42px;
  padding: 0 34px;
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.32);
  cursor: pointer;
}
</style>
