<template>
  <div class="page">
    <!-- 顶部 -->
    <div class="top-bar">
      <div class="title">购物车</div>
      <span v-if="list.length" class="manage" @click="manage = !manage">
        {{ manage ? '完成' : '管理' }}
      </span>
    </div>

    <!-- 空状态 -->
    <div v-if="list.length === 0" class="empty-state">
      <van-empty image="https://img.yzcdn.cn/vant/custom-empty-image.png" description="购物车空空如也，去逛逛吧～">
        <van-button type="primary" round size="normal" color="var(--color-primary)" @click="$router.push('/home')">
          去首页逛逛
        </van-button>
      </van-empty>
    </div>

    <!-- 商户分组列表 -->
    <van-checkbox-group v-else v-model="selected">
      <div v-for="group in groupedList" :key="group.merchantId" class="merchant-block">
        <!-- 店铺标题 -->
        <div class="shop-head">
          <van-checkbox :name="'shop-' + group.merchantId" :model-value="isShopAllSelected(group)" @click.prevent="toggleShop(group)" />
          <div class="shop-icon">🏬</div>
          <div class="shop-name">{{ group.merchantName }}</div>
          <van-icon name="arrow" size="12" class="shop-arrow" />
        </div>

        <!-- 商品列表 -->
        <van-swipe-cell v-for="item in group.items" :key="item.id" class="item-cell">
          <div class="cart-item">
            <van-checkbox :name="item.id" class="item-check" />
            <div class="thumb-wrap" @click="$router.push(`/product/${item.product?.id}`)">
              <img :src="item.product?.image || 'https://placehold.co/200x200?text=Item'" class="thumb" />
            </div>
            <div class="item-info">
              <div class="item-name">{{ item.product?.name }}</div>
              <div v-if="item.variant" class="item-sku">
                {{ Object.values(item.variant?.attributes || {}).join(' / ') }}
              </div>
              <div class="item-foot">
                <div class="item-price">
                  ¥<span class="price-num">{{ Number(item.variant?.sales_price || item.product?.promotion_price || item.product?.sales_price || 0).toFixed(2) }}</span>
                </div>
                <van-stepper
                  v-model="item.quantity"
                  min="1"
                  integer
                  button-size="22"
                  @change="onStepperChange(item)"
                />
              </div>
            </div>
          </div>
          <template #right>
            <van-button square text="删除" type="danger" class="del-btn" @click="remove(item.id)" />
          </template>
        </van-swipe-cell>
      </div>

      <!-- 推荐位 -->
      <div class="recommend-tip">— 滑动查看更多 —</div>
    </van-checkbox-group>

    <!-- 底部 sticky 工具栏 -->
    <div v-if="list.length" class="bottom-bar">
      <div class="bb-left">
        <van-checkbox :model-value="isAllSelected" @click="toggleAll">全选</van-checkbox>
      </div>
      <div class="bb-mid">
        <div v-if="!manage" class="total-row">
          <span class="total-label">合计</span>
          <span class="total-price">¥<span class="total-num">{{ totalPrice.toFixed(2) }}</span></span>
        </div>
        <div v-else class="total-row">
          <span class="total-label">已选 {{ selected.length }} 件</span>
        </div>
      </div>
      <button v-if="!manage" class="btn-checkout" :disabled="!selected.length" @click="checkout">
        结算 ({{ selected.length }})
      </button>
      <button v-else class="btn-del-batch" :disabled="!selected.length" @click="batchRemove">
        删除
      </button>
    </div>

    <TabBar />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Stepper as VanStepper, Button as VanButton, SwipeCell as VanSwipeCell,
  CheckboxGroup as VanCheckboxGroup, Checkbox as VanCheckbox,
  Empty as VanEmpty, Icon as VanIcon, showConfirmDialog,
} from 'vant';
import TabBar from '@/components/TabBar.vue';
import { cartApi } from '@/api';

const router = useRouter();
const list = ref([]);
const selected = ref([]);
const manage = ref(false);

async function load() {
  list.value = await cartApi.list();
  selected.value = list.value.filter(i => i.selected).map(i => i.id);
}
onMounted(load);

const groupedList = computed(() => {
  const map = new Map();
  for (const it of list.value) {
    const mid = it.product?.merchant_id || it.merchant_id || 0;
    const mname = it.product?.merchant?.name || it.merchant_name || '默认店铺';
    if (!map.has(mid)) map.set(mid, { merchantId: mid, merchantName: mname, items: [] });
    map.get(mid).items.push(it);
  }
  return Array.from(map.values());
});

const totalPrice = computed(() => {
  return list.value.filter(i => selected.value.includes(i.id))
    .reduce((s, i) => s + (i.variant?.sales_price || i.product?.promotion_price || i.product?.sales_price || 0) * i.quantity, 0);
});

const isAllSelected = computed(() => list.value.length > 0 && selected.value.length === list.value.length);

function isShopAllSelected(group) {
  return group.items.every(i => selected.value.includes(i.id));
}
function toggleShop(group) {
  const allIds = group.items.map(i => i.id);
  if (isShopAllSelected(group)) {
    selected.value = selected.value.filter(id => !allIds.includes(id));
  } else {
    selected.value = Array.from(new Set([...selected.value, ...allIds]));
  }
}
function toggleAll() {
  selected.value = isAllSelected.value ? [] : list.value.map(i => i.id);
}
async function onStepperChange(item) {
  await cartApi.update(item.id, { quantity: item.quantity });
}
async function remove(id) {
  await cartApi.remove(id);
  selected.value = selected.value.filter(x => x !== id);
  load();
}
async function batchRemove() {
  if (!selected.value.length) return;
  try { await showConfirmDialog({ title: '确认删除', message: `确定删除 ${selected.value.length} 件商品？` }); } catch { return; }
  await cartApi.batchRemove(selected.value);
  selected.value = [];
  load();
}
function checkout() {
  if (!selected.value.length) return;
  router.push({ path: '/checkout', query: { ids: selected.value.join(',') } });
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 130px;
}

/* 顶部栏 */
.top-bar {
  position: sticky;
  top: 0;
  z-index: 9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(env(safe-area-inset-top, 0px) + 12px) 16px 12px;
  background: #fff;
  border-bottom: 1px solid var(--color-divider);
}
.top-bar .title { font-size: 17px; font-weight: 700; color: var(--color-text-primary); }
.top-bar .manage { font-size: 13px; color: var(--color-primary); padding: 4px 8px; }

/* 空状态 */
.empty-state {
  padding: 60px 20px 80px;
  background: #fff;
  margin: 12px;
  border-radius: 14px;
}

/* 店铺分组 */
.merchant-block {
  background: #fff;
  margin: 10px 12px;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
}
.shop-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--color-divider);
}
.shop-head .shop-icon { font-size: 16px; }
.shop-head .shop-name { font-size: 14px; font-weight: 600; flex: 1; }
.shop-head .shop-arrow { color: var(--color-text-placeholder); }

/* 商品 item */
.item-cell { border-bottom: 1px solid var(--color-divider); }
.item-cell:last-child { border-bottom: none; }
.cart-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: #fff;
}
.item-check { flex-shrink: 0; }
.thumb-wrap { flex-shrink: 0; }
.thumb {
  width: 80px;
  height: 80px;
  border-radius: 10px;
  object-fit: cover;
  background: #f5f5f5;
}
.item-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.item-name {
  font-size: 14px;
  color: var(--color-text-primary);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.item-sku {
  font-size: 11px;
  color: var(--color-text-secondary);
  background: var(--color-divider);
  border-radius: 4px;
  padding: 2px 6px;
  align-self: flex-start;
}
.item-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2px;
}
.item-price {
  color: var(--color-primary);
  font-weight: 700;
  font-size: 13px;
}
.item-price .price-num { font-size: 18px; }

.del-btn { height: 100%; }

.recommend-tip {
  text-align: center;
  font-size: 12px;
  color: var(--color-text-placeholder);
  padding: 18px 0 8px;
}

/* 底部 sticky 工具栏 */
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 50px;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px calc(env(safe-area-inset-bottom, 0px) + 10px);
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
  z-index: 11;
}
.bb-left { flex-shrink: 0; }
.bb-mid { flex: 1; }
.total-row { display: flex; align-items: baseline; gap: 6px; }
.total-label { font-size: 13px; color: var(--color-text-secondary); }
.total-price { color: var(--color-primary); font-size: 13px; font-weight: 600; }
.total-price .total-num { font-size: 20px; font-weight: 800; }

.btn-checkout {
  background: linear-gradient(135deg, #ff4d4f, #ff7a45);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 10px 22px;
  font-size: 14px;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.35);
  cursor: pointer;
}
.btn-checkout:disabled {
  background: #ffd0d2;
  box-shadow: none;
  color: #fff;
}
.btn-del-batch {
  background: #fff;
  color: var(--color-primary);
  border: 1px solid var(--color-primary);
  border-radius: 999px;
  padding: 9px 22px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.btn-del-batch:disabled { color: #ccc; border-color: #eee; }
</style>
