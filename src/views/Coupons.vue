<template>
  <div class="page">
    <van-nav-bar title="我的优惠券" left-arrow @click-left="$router.back()" class="nav">
      <template #right>
        <span class="get-btn" @click="$router.push('/coupons/center')">
          <van-icon name="gift-o" /> 领券
        </span>
      </template>
    </van-nav-bar>

    <van-tabs
      v-model:active="status"
      @change="load"
      class="cp-tabs"
      line-width="20"
      line-height="3"
      sticky
    >
      <van-tab title="未使用" name="unused" />
      <van-tab title="已使用" name="used" />
      <van-tab title="已过期" name="expired" />
    </van-tabs>

    <van-empty v-if="!raw.length" :description="emptyText" image-size="100">
      <button v-if="status === 'unused'" class="empty-btn" @click="$router.push('/coupons/center')">
        去领券
      </button>
    </van-empty>

    <div v-else class="coupon-list">
      <div
        v-for="uc in raw"
        :key="uc.id"
        class="coupon-card"
        :class="status"
      >
        <div class="cc-left">
          <div class="cc-val">
            <template v-if="uc.coupon.type === 'amount'">
              <span class="yen">¥</span>{{ uc.coupon.discount_amount }}
            </template>
            <template v-else>
              {{ uc.coupon.discount_percent }}<span class="zhe">折</span>
            </template>
          </div>
          <div class="cc-cond">满 {{ uc.coupon.min_amount }} 可用</div>
        </div>

        <div class="cc-perforation">
          <span v-for="i in 6" :key="i" class="dot"></span>
        </div>

        <div class="cc-right">
          <div class="cc-name">{{ uc.coupon.name }}</div>
          <div class="cc-tag">{{ uc.coupon.scope || '全场通用' }}</div>
          <div class="cc-time">
            <van-icon name="clock-o" />
            <span>{{ formatDate(uc.expired_at) }} 截止</span>
          </div>
          <button
            v-if="status === 'unused'"
            class="cc-btn"
            @click="$router.push('/home')"
          >
            立即使用
          </button>
          <div v-else-if="status === 'used'" class="cc-stamp used">已使用</div>
          <div v-else class="cc-stamp expired">已过期</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import {
  NavBar as VanNavBar, Tabs as VanTabs, Tab as VanTab,
  Icon as VanIcon, Empty as VanEmpty,
} from 'vant';
import { couponApi } from '@/api';

const status = ref('unused');
const raw = ref([]);

const emptyText = computed(() => ({
  unused: '还没有可用优惠券',
  used: '没有已使用的优惠券',
  expired: '没有过期的优惠券',
}[status.value]));

async function load() {
  try {
    const res = await couponApi.mine({ status: status.value });
    raw.value = res?.data ?? res ?? [];
  } catch {
    raw.value = [];
  }
}

function formatDate(t) {
  if (!t) return '';
  const d = new Date(t);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

onMounted(load);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }
.cp-tabs { background: #fff; }

.get-btn {
  font-size: 13px;
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.empty-btn {
  margin-top: 14px;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 8px 24px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

/* coupon */
.coupon-list { padding: 12px; display: flex; flex-direction: column; gap: 12px; }

.coupon-card {
  position: relative;
  display: flex;
  align-items: stretch;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
  height: 110px;
}
.coupon-card.used,
.coupon-card.expired {
  filter: grayscale(0.6);
  opacity: 0.85;
}

.cc-left {
  background: var(--grad-red);
  color: #fff;
  width: 110px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  flex-shrink: 0;
  position: relative;
}
.coupon-card.used .cc-left,
.coupon-card.expired .cc-left {
  background: linear-gradient(135deg, #c8c9cc, #8a8f99);
}

.cc-val {
  font-size: 30px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -1px;
}
.yen { font-size: 16px; font-weight: 600; margin-right: 2px; }
.zhe { font-size: 16px; font-weight: 600; margin-left: 2px; }
.cc-cond {
  font-size: 11px;
  opacity: 0.92;
  margin-top: 4px;
}

/* 锯齿分隔 */
.cc-perforation {
  width: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 4px 0;
  background: linear-gradient(to right, var(--color-bg) 50%, #fff 50%);
}
.cc-perforation .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-bg);
  margin-left: 2px;
}

.cc-right {
  flex: 1;
  padding: 10px 14px 10px 4px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  min-width: 0;
}
.cc-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cc-tag {
  display: inline-block;
  margin-top: 4px;
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-radius: 4px;
  padding: 1px 6px;
  font-size: 10px;
  width: fit-content;
}
.cc-time {
  font-size: 11px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 2px;
}

.cc-btn {
  position: absolute;
  right: 12px;
  bottom: 12px;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(255, 77, 79, 0.3);
}

.cc-stamp {
  position: absolute;
  right: 12px;
  top: 12px;
  border: 1.5px solid #c8c9cc;
  color: #8a8f99;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  transform: rotate(-12deg);
}
</style>
