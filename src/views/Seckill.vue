<template>
  <div class="seckill-page">
    <!-- 渐变头部 -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-title">限时秒杀</span>
        <van-icon name="share-o" size="20" color="#fff" />
      </div>
      <div class="hero-body">
        <div class="hero-slogan">⚡ 整点开抢 · 低至 1 折 ⚡</div>
        <div v-if="ongoingRemain > 0" class="hero-count">
          <span class="hc-label">距本场结束</span>
          <van-count-down :time="ongoingRemain" format="HH:mm:ss" class="hc-num" />
        </div>
      </div>
    </div>

    <Skeleton v-if="loading" variant="product-list" :rows="5" />

    <template v-else>
      <!-- 正在抢 -->
      <div v-if="ongoing.length" class="section anim-fade-up">
        <div class="section-head">
          <div class="sh-left">
            <span class="sh-dot"></span>
            <span class="sh-title">正在疯抢</span>
            <span class="sh-tag">HOT</span>
          </div>
          <span class="sh-count">{{ ongoing.length }} 件商品</span>
        </div>

        <div
          v-for="item in ongoing"
          :key="item.id"
          class="sk-card"
          @click="goDetail(item.id)"
        >
          <div class="sk-img-wrap">
            <van-image :src="item.product.image" fit="cover" class="sk-img" />
            <span class="sk-discount" v-if="item.product.sales_price > 0">
              {{ Math.round((item.seckill_price / item.product.sales_price) * 10) }}折
            </span>
          </div>
          <div class="sk-info">
            <div class="sk-name">{{ item.product.name }}</div>
            <div class="sk-prices">
              <span class="sk-price">¥{{ Number(item.seckill_price || 0).toFixed(2) }}</span>
              <span class="sk-origin" v-if="item.product.sales_price > 0">¥{{ Number(item.product.sales_price).toFixed(2) }}</span>
            </div>
            <div class="sk-progress-wrap">
              <van-progress
                :percentage="Math.round((item.sold / item.stock) * 100)"
                color="linear-gradient(90deg,#ff4d4f,#ff7a45)"
                track-color="#ffe6e6"
                :show-pivot="false"
                stroke-width="8"
              />
              <span class="sk-progress-txt">
                已抢 {{ Math.round((item.sold / item.stock) * 100) }}%
              </span>
            </div>
          </div>
          <van-button
            class="sk-btn"
            type="danger"
            round
            size="small"
            :disabled="item.stock <= item.sold"
          >
            {{ item.stock > item.sold ? '马上抢' : '已抢光' }}
          </van-button>
        </div>
      </div>

      <!-- 即将开始 -->
      <div v-if="upcoming.length" class="section anim-fade-up">
        <div class="section-head">
          <div class="sh-left">
            <span class="sh-dot upcoming"></span>
            <span class="sh-title">即将开始</span>
          </div>
          <span class="sh-count">{{ upcoming.length }} 件商品</span>
        </div>
        <div
          v-for="item in upcoming"
          :key="item.id"
          class="sk-card upcoming-card"
        >
          <div class="sk-img-wrap">
            <van-image :src="item.product.image" fit="cover" class="sk-img" />
            <span class="sk-tag-upcoming">即将开抢</span>
          </div>
          <div class="sk-info">
            <div class="sk-name">{{ item.product.name }}</div>
            <div class="sk-prices">
              <span class="sk-price-soon">¥{{ item.seckill_price }}</span>
            </div>
            <div class="sk-soon-time">
              <van-icon name="clock-o" />
              <span>{{ formatStartTime(item.starts_at) }}</span>
            </div>
          </div>
          <van-button class="sk-btn" type="warning" round size="small" plain>提醒我</van-button>
        </div>
      </div>

      <van-empty
        v-if="!ongoing.length && !upcoming.length"
        description="暂无秒杀场次"
        image-size="100"
      />
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Button as VanButton, CountDown as VanCountDown, Empty as VanEmpty,
  Icon as VanIcon, Image as VanImage, Progress as VanProgress,
  showToast,
} from 'vant'
import { promotion } from '@/api/v2'
import Skeleton from '@/components/Skeleton.vue'

const router = useRouter()
const ongoing = ref([])
const upcoming = ref([])
const loading = ref(true)
let pollTimer = null

const ongoingRemain = computed(() => {
  if (!ongoing.value.length) return 0
  const earliest = ongoing.value.reduce((min, x) => {
    const t = new Date(x.ends_at).getTime() - Date.now()
    return t < min ? t : min
  }, Infinity)
  return Math.max(0, earliest)
})

async function load() {
  try {
    const [a, b] = await Promise.all([
      promotion.seckillList(),
      promotion.seckillUpcoming(),
    ])
    ongoing.value = a.data?.data ?? a.data ?? []
    upcoming.value = b.data?.data ?? b.data ?? []
  } catch (e) {
    showToast(e.message || '加载失败')
  } finally {
    loading.value = false
  }
}

function goDetail(id) {
  router.push(`/seckill/${id}`)
}

function formatStartTime(t) {
  const diff = new Date(t).getTime() - Date.now()
  if (diff < 60000) return '即将开始'
  const h = Math.floor(diff / 3600000)
  if (h > 24) return `${Math.floor(h / 24)} 天后开抢`
  if (h >= 1) return `${h} 小时后开抢`
  return `${Math.floor(diff / 60000)} 分钟后开抢`
}

onMounted(() => {
  load()
  pollTimer = setInterval(load, 30000)
})

import { onUnmounted } from 'vue'
onUnmounted(() => clearInterval(pollTimer))
</script>

<style scoped>
.seckill-page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}

/* hero */
.hero {
  position: relative;
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 12px 26px;
  color: #fff;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 60%, #ffb800 100%);
  z-index: 0;
}
.hero-bg::before,
.hero-bg::after {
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
  align-items: center;
  justify-content: space-between;
  height: 36px;
}
.hero-title { font-size: 17px; font-weight: 700; }

.hero-body { padding-top: 8px; }
.hero-slogan {
  font-size: 14px;
  font-weight: 600;
  opacity: 0.95;
}
.hero-count {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 0, 0, 0.22);
  border-radius: 12px;
  padding: 10px 14px;
  backdrop-filter: blur(4px);
  width: fit-content;
}
.hc-label { font-size: 12px; opacity: 0.92; }
.hc-num {
  color: #fff;
  font-weight: 800;
  font-size: 18px;
  letter-spacing: 1px;
}

/* section */
.section {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 14px;
  box-shadow: var(--shadow-card);
}
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.sh-left { display: flex; align-items: center; gap: 6px; }
.sh-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(255, 77, 79, 0.18);
  animation: pulse 1.4s ease-in-out infinite;
}
.sh-dot.upcoming { background: var(--color-orange); box-shadow: 0 0 0 4px rgba(255, 122, 69, 0.18); }
.sh-title { font-size: 15px; font-weight: 700; }
.sh-tag {
  background: var(--grad-red);
  color: #fff;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 600;
}
.sh-count { font-size: 12px; color: var(--color-text-secondary); }

/* card */
.sk-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.sk-card:last-child { border-bottom: 0; }
.sk-img-wrap {
  position: relative;
  width: 92px;
  height: 92px;
  flex-shrink: 0;
  border-radius: 10px;
  overflow: hidden;
  background: #f5f5f5;
}
.sk-img { width: 100%; height: 100%; }
.sk-img :deep(img) { object-fit: cover; }
.sk-discount {
  position: absolute;
  top: 0;
  left: 0;
  background: var(--grad-red);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 10px 0 10px 0;
}
.sk-tag-upcoming {
  position: absolute;
  top: 0;
  left: 0;
  background: linear-gradient(135deg, #ff9d24, #ffb800);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 10px 0 10px 0;
}
.sk-info {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sk-name {
  font-size: 14px;
  line-height: 1.35;
  max-height: 38px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-weight: 500;
}
.sk-prices { display: flex; align-items: baseline; gap: 6px; }
.sk-price {
  color: var(--color-primary);
  font-size: 18px;
  font-weight: 800;
}
.sk-origin {
  color: var(--color-text-secondary);
  text-decoration: line-through;
  font-size: 12px;
}
.sk-price-soon {
  color: var(--color-orange);
  font-size: 18px;
  font-weight: 800;
}
.sk-progress-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sk-progress-wrap :deep(.van-progress) { flex: 1; }
.sk-progress-txt {
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
}
.sk-soon-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-secondary);
}

.sk-btn {
  flex-shrink: 0;
  height: 30px;
  padding: 0 14px;
  font-weight: 600;
}
.sk-btn :deep(.van-button__text) { font-size: 12px; }

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.18); opacity: 0.85; }
}
</style>
