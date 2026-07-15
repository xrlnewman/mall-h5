<template>
  <div class="page">
    <!-- 渐变头部 -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-title">领券中心</span>
        <van-icon name="orders-o" size="20" color="#fff" @click="$router.push('/coupons')" />
      </div>
      <div class="hero-body">
        <div class="hero-slogan">天天领券 · 满减更省</div>
        <div class="hero-stats">
          <div class="hs-item">
            <div class="hs-num">{{ list.length }}</div>
            <div class="hs-lab">可领券</div>
          </div>
          <div class="hs-divider"></div>
          <div class="hs-item">
            <div class="hs-num">每日</div>
            <div class="hs-lab">更新</div>
          </div>
        </div>
      </div>
    </div>

    <div class="list">
      <van-empty v-if="!list.length" description="暂无可领优惠券" image-size="100" />

      <div v-for="c in list" :key="c.id" class="coupon-card anim-fade-up">
        <div class="cc-left">
          <div class="cc-val">
            <template v-if="c.type === 'amount'">
              <span class="yen">¥</span>{{ c.discount_amount }}
            </template>
            <template v-else>
              {{ c.discount_percent }}<span class="zhe">折</span>
            </template>
          </div>
          <div class="cc-cond">满 {{ c.min_amount }} 可用</div>
        </div>

        <div class="cc-perforation">
          <span v-for="i in 6" :key="i" class="dot"></span>
        </div>

        <div class="cc-right">
          <div class="cc-name">{{ c.name }}</div>
          <div class="cc-tag">{{ c.scope || '全场通用' }}</div>
          <div class="cc-time">
            <van-icon name="clock-o" />
            <span>{{ formatDate(c.end_at) }} 截止</span>
          </div>
          <button
            class="cc-btn"
            :class="{ claimed: claimedIds.includes(c.id) }"
            :disabled="claimedIds.includes(c.id)"
            @click="claim(c)"
          >
            {{ claimedIds.includes(c.id) ? '已领取' : '立即领取' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Icon as VanIcon, Empty as VanEmpty, showSuccessToast, showToast } from 'vant';
import { couponApi } from '@/api';

const list = ref([]);
const claimedIds = ref([]);

onMounted(async () => {
  list.value = (await couponApi.available()).data;
});

async function claim(c) {
  try {
    await couponApi.claim(c.id);
    showSuccessToast('领取成功');
    claimedIds.value.push(c.id);
  } catch (e) {
    showToast(e.message || '领取失败');
  }
}

function formatDate(t) {
  if (!t) return '';
  const d = new Date(t);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}

/* hero */
.hero {
  position: relative;
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 12px 24px;
  color: #fff;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff5e62 50%, #ff7a45 100%);
  z-index: 0;
}
.hero-bg::before, .hero-bg::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
}
.hero-bg::before { width: 220px; height: 220px; top: -110px; right: -70px; }
.hero-bg::after { width: 140px; height: 140px; bottom: -60px; left: -40px; background: rgba(255, 255, 255, 0.08); }

.hero-nav, .hero-body { position: relative; z-index: 1; }
.hero-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 36px;
}
.hero-title { font-size: 17px; font-weight: 700; }
.hero-body { padding-top: 10px; }
.hero-slogan { font-size: 13px; opacity: 0.95; }

.hero-stats {
  display: flex;
  align-items: center;
  margin-top: 12px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 14px;
  padding: 10px 14px;
  width: fit-content;
  backdrop-filter: blur(6px);
}
.hs-item { padding: 0 16px; text-align: center; }
.hs-num { font-size: 18px; font-weight: 800; }
.hs-lab { font-size: 11px; opacity: 0.9; margin-top: 2px; }
.hs-divider { width: 1px; height: 20px; background: rgba(255, 255, 255, 0.3); }

.list { padding: 12px; display: flex; flex-direction: column; gap: 12px; }

/* coupon card */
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
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.3);
}
.cc-btn.claimed {
  background: #f0f0f0;
  color: var(--color-text-secondary);
  box-shadow: none;
  cursor: not-allowed;
}
</style>
