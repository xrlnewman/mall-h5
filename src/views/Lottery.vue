<template>
  <div class="page">
    <!-- 渐变背景 -->
    <div class="page-bg"></div>

    <!-- 顶部 nav -->
    <div class="top-nav">
      <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
      <span class="tn-title">幸运抽奖</span>
      <van-icon name="question-o" size="20" color="#fff" />
    </div>

    <Skeleton v-if="loading" variant="product-detail" />
    <template v-else-if="activity">
      <div class="banner">
        <div class="b-tag">
          <van-icon name="fire" />
          <span>大奖等你来抽</span>
        </div>
        <h1 class="b-title">{{ activity.name }}</h1>
        <div class="b-info">
          <div class="bi-item">
            <div class="bi-num">{{ activity.cost_points }}</div>
            <div class="bi-lab">积分/次</div>
          </div>
          <div class="bi-divider"></div>
          <div class="bi-item">
            <div class="bi-num">{{ remaining ?? '∞' }}</div>
            <div class="bi-lab">剩余次数</div>
          </div>
        </div>
      </div>

      <!-- 转盘 -->
      <div class="turntable">
        <!-- 灯泡装饰 -->
        <div class="bulbs">
          <span v-for="i in 16" :key="i" class="bulb" :style="bulbStyle(i)"></span>
        </div>

        <div class="pointer">
          <van-icon name="play" />
        </div>

        <div class="pan" :style="panStyle">
          <div
            v-for="(p, i) in prizes"
            :key="i"
            class="slice"
            :style="sliceStyle(i)"
          >
            <div class="prize-text">{{ p.name }}</div>
          </div>
        </div>

        <button
          class="center-btn"
          :disabled="rolling"
          @click="draw"
        >
          <van-loading v-if="rolling" color="#fff" size="20" />
          <template v-else>
            <span class="cb-text">GO</span>
            <span class="cb-sub">立即抽奖</span>
          </template>
        </button>
      </div>

      <!-- 中奖记录 -->
      <div class="records">
        <div class="rh-row">
          <div class="rh-title">
            <van-icon name="medal-o" />
            <span>我的中奖记录</span>
          </div>
        </div>
        <div v-if="!myRecords.length" class="empty-rec">
          <van-icon name="gift-o" size="36" color="#ffd6d7" />
          <div>还没有抽奖记录，快试试手气吧</div>
        </div>
        <div v-else class="rec-list">
          <div v-for="r in myRecords" :key="r.id" class="rec-item">
            <div class="ri-icon"><van-icon name="gift-o" /></div>
            <div class="ri-info">
              <div class="ri-name">{{ r.prize_name }}</div>
              <div class="ri-time">{{ formatTime(r.created_at) }}</div>
            </div>
            <van-tag type="danger" round size="medium">已中奖</van-tag>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { showDialog, showToast, Icon as VanIcon, Tag as VanTag, Loading as VanLoading } from 'vant'
import request from '@/utils/request'
import { useRoute } from 'vue-router'
import Skeleton from '@/components/Skeleton.vue'

const route = useRoute()
const id = +route.params.id
const activity = ref(null)
const prizes = ref([])
const myRecords = ref([])
const loading = ref(true)
const rolling = ref(false)
const rotation = ref(0)
const remaining = ref(null)

const panStyle = computed(() => ({
  transform: `rotate(${rotation.value}deg)`,
  transition: rolling.value ? 'transform 3s cubic-bezier(.22,1,.36,1)' : 'none',
}))

function sliceStyle(i) {
  const angle = 360 / Math.max(prizes.value.length, 1)
  const colors = ['#ff4d4f', '#ff7a45', '#ffb800', '#ff9d24', '#ff5e62', '#ff6b9d', '#fa6e7e', '#ffa07a']
  return {
    transform: `rotate(${i * angle}deg) skewY(${90 - angle}deg)`,
    background: colors[i % colors.length],
  }
}

function bulbStyle(i) {
  const angle = (i - 1) * (360 / 16)
  return {
    transform: `rotate(${angle}deg) translateY(-150px)`,
    animationDelay: `${(i - 1) * 0.1}s`,
  }
}

async function load() {
  try {
    const r = await request.get(`/lottery/${id}`)
    activity.value = r.data?.activity
    prizes.value = activity.value?.prizes || []
    remaining.value = r.data?.remaining_chance
    const m = await request.get('/lottery/me/records')
    myRecords.value = m.data?.data ?? m.data ?? []
  } finally { loading.value = false }
}

async function draw() {
  if (rolling.value) return
  rolling.value = true
  try {
    const r = await request.post(`/lottery/${id}/draw`)
    const prize = r.data?.prize
    const idx = prizes.value.findIndex(p => p.name === prize.name)
    const angle = 360 / prizes.value.length
    rotation.value = 360 * 5 + (360 - idx * angle - angle / 2)
    setTimeout(() => {
      rolling.value = false
      showDialog({ title: '🎉 恭喜中奖', message: `获得：${prize.name}` })
      load()
    }, 3000)
  } catch (e) {
    rolling.value = false
    showToast(e.message || '抽奖失败')
  }
}

function formatTime(t) {
  if (!t) return ''
  const d = new Date(t)
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

onMounted(load)
</script>

<style scoped>
.page {
  position: relative;
  min-height: 100vh;
  overflow-x: hidden;
  padding-bottom: 30px;
}
.page-bg {
  position: fixed;
  inset: 0;
  background:
    radial-gradient(circle at 20% 0%, rgba(255, 184, 0, 0.4), transparent 50%),
    radial-gradient(circle at 80% 30%, rgba(255, 122, 69, 0.35), transparent 50%),
    linear-gradient(180deg, #d9363e 0%, #ff4d4f 40%, #ff7a45 100%);
  z-index: -1;
}

.top-nav {
  position: relative;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(env(safe-area-inset-top, 0px) + 8px) 16px;
  color: #fff;
}
.tn-title { font-size: 17px; font-weight: 700; }

.banner {
  text-align: center;
  color: #fff;
  padding: 20px 16px 10px;
  position: relative;
  z-index: 1;
}
.b-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(0, 0, 0, 0.22);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  font-weight: 600;
}
.b-title {
  font-size: 24px;
  font-weight: 800;
  margin: 10px 0 12px;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  letter-spacing: -0.5px;
}
.b-info {
  display: inline-flex;
  align-items: center;
  background: rgba(0, 0, 0, 0.22);
  border-radius: 14px;
  padding: 10px 14px;
  backdrop-filter: blur(6px);
}
.bi-item { padding: 0 18px; text-align: center; }
.bi-num { font-size: 20px; font-weight: 800; }
.bi-lab { font-size: 11px; opacity: 0.92; margin-top: 2px; }
.bi-divider { width: 1px; height: 22px; background: rgba(255, 255, 255, 0.3); }

/* turntable */
.turntable {
  width: 300px;
  height: 300px;
  margin: 24px auto 16px;
  position: relative;
}
.bulbs {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}
.bulb {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 10px;
  height: 10px;
  margin: -5px 0 0 -5px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 12px rgba(255, 255, 255, 0.8);
  animation: bulb-blink 1.2s ease-in-out infinite;
}
@keyframes bulb-blink {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}

.pointer {
  position: absolute;
  top: 30px;
  left: 50%;
  transform: translateX(-50%) rotate(-90deg);
  z-index: 4;
  color: #ff4d4f;
  font-size: 30px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

.pan {
  position: absolute;
  inset: 20px;
  border-radius: 50%;
  border: 4px solid #fff;
  box-shadow:
    0 0 0 6px #ffb800,
    0 10px 30px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  background: #fff;
  z-index: 2;
}
.slice {
  position: absolute;
  width: 50%;
  height: 50%;
  top: 0;
  left: 50%;
  transform-origin: 0 100%;
  overflow: hidden;
}
.prize-text {
  position: absolute;
  top: 8px;
  left: -10px;
  width: 70px;
  text-align: center;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  transform: skewY(-67.5deg) rotate(22.5deg);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
}

.center-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 76px;
  height: 76px;
  border-radius: 50%;
  border: 4px solid #fff;
  background: linear-gradient(135deg, #ff4d4f, #d9363e);
  color: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 6px 16px rgba(0, 0, 0, 0.3),
    inset 0 -2px 6px rgba(0, 0, 0, 0.2);
  z-index: 3;
  font-family: inherit;
  transition: transform 0.1s;
}
.center-btn:active:not(:disabled) { transform: translate(-50%, -50%) scale(0.95); }
.center-btn:disabled { opacity: 0.85; }
.cb-text { font-size: 22px; font-weight: 900; line-height: 1; letter-spacing: 1px; }
.cb-sub { font-size: 9px; opacity: 0.95; margin-top: 2px; }

/* records */
.records {
  background: #fff;
  border-radius: 16px 16px 0 0;
  margin: 16px 12px 0;
  padding: 16px;
  box-shadow: 0 -4px 18px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 2;
}
.rh-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.rh-title {
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 4px;
}
.rh-title :deep(.van-icon) { color: var(--color-orange); }

.empty-rec {
  text-align: center;
  padding: 30px 0 14px;
  color: var(--color-text-secondary);
  font-size: 13px;
}
.empty-rec :deep(.van-icon) { display: block; margin: 0 auto 8px; }

.rec-list { display: flex; flex-direction: column; gap: 8px; }
.rec-item {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--color-bg);
  border-radius: 10px;
  padding: 10px 12px;
}
.ri-icon {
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
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.3);
}
.ri-info { flex: 1; min-width: 0; }
.ri-name { font-size: 14px; font-weight: 600; }
.ri-time { font-size: 11px; color: var(--color-text-secondary); margin-top: 2px; }
</style>
