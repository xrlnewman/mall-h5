<template>
  <div class="bg-page">
    <van-nav-bar
      :title="$t('promotion.bargain')"
      left-arrow
      @click-left="$router.back()"
      class="nav"
    />

    <Skeleton v-if="loading" variant="product-detail" />
    <template v-else-if="activity">
      <div class="banner-wrap">
        <van-image :src="activity.product.image" fit="cover" class="banner" />
      </div>

      <!-- 当前价格大 block -->
      <div class="cut-block">
        <div class="cb-bg">
          <span class="cb-c cb-c1"></span>
          <span class="cb-c cb-c2"></span>
        </div>
        <div class="cb-inner">
          <div class="cb-tag">
            <van-icon name="hot" />
            砍价进行中
          </div>
          <div class="cb-label">当前价格</div>
          <div class="cb-price">
            <span class="yen">¥</span>{{ currentPrice }}
          </div>
          <div class="cb-meta">
            <span class="cb-origin">原价 ¥{{ activity.start_price }}</span>
            <span class="cb-floor">最低可砍至 ¥{{ activity.floor_price }}</span>
          </div>
          <div class="cb-progress">
            <van-progress
              :percentage="progress"
              color="linear-gradient(90deg,#fff,#ffe7d6)"
              track-color="rgba(255,255,255,0.25)"
              stroke-width="10"
              :show-pivot="false"
            />
            <div class="cb-progress-txt">已砍 {{ progress }}%</div>
          </div>
        </div>
      </div>

      <!-- 我的状态 -->
      <div v-if="myBargain" class="card status-card">
        <div class="status-row">
          <div>
            <div class="status-text">{{ statusText }}</div>
            <div class="status-info">
              已助力 <b>{{ myBargain.helped_count }}</b> 人 · 剩余
              <van-count-down :time="remain" format="HH:mm:ss" class="status-cd" />
            </div>
          </div>
          <div class="status-icon">
            <van-icon
              :name="myBargain.status === 'success' ? 'success' : 'hot-o'"
              :color="myBargain.status === 'success' ? '#07c160' : '#ff4d4f'"
              size="40"
            />
          </div>
        </div>
        <div v-if="myBargain.status === 'success'" class="status-action">
          <button class="btn-action" @click="goPay">
            立即下单（¥{{ currentPrice }}）
          </button>
        </div>
        <div v-else-if="myBargain.status === 'ongoing'" class="status-action">
          <button class="btn-action" @click="share">
            <van-icon name="share-o" />
            邀请好友帮我砍
          </button>
        </div>
      </div>

      <div v-else class="card">
        <button class="btn-action" @click="start">
          <van-icon name="hot-o" />
          立即发起砍价
        </button>
      </div>

      <!-- 助力 -->
      <div v-if="canHelp" class="card help-card">
        <div class="help-icon">
          <van-icon name="like" color="#ff4d4f" size="36" />
        </div>
        <div class="help-text">
          <div class="help-title">朋友邀请你帮砍</div>
          <div class="help-tip">点一下，免费帮 TA 砍掉几块钱</div>
        </div>
        <button class="btn-help" @click="help">帮砍一刀</button>
      </div>

      <!-- 商品名 -->
      <div class="card">
        <div class="section-bar">商品详情</div>
        <h3 class="prod-name">{{ activity.product.name }}</h3>
        <p class="prod-desc">{{ activity.product.description }}</p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NavBar as VanNavBar, Icon as VanIcon, Image as VanImage,
  CountDown as VanCountDown, Progress as VanProgress,
  showToast, showDialog,
} from 'vant'
import { promotion } from '@/api/v2'
import { useUserStore } from '@/stores/user'
import Skeleton from '@/components/Skeleton.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const activityId = +route.params.id
const helpForBargainId = route.query.help ? +route.query.help : null

const activity = ref(null)
const myBargain = ref(null)
const loading = ref(true)

const currentPrice = computed(() => myBargain.value?.current_price ?? activity.value?.start_price ?? 0)
const remain = computed(() => myBargain.value
  ? Math.max(0, new Date(myBargain.value.expires_at).getTime() - Date.now())
  : 0)
const progress = computed(() => {
  if (!activity.value) return 0
  return Math.min(100, Math.round(
    ((activity.value.start_price - currentPrice.value) /
    (activity.value.start_price - activity.value.floor_price)) * 100
  ))
})
const statusText = computed(() => ({
  ongoing: '砍价进行中',
  success: '✅ 砍到底价，立即下单',
  expired: '已过期',
  used: '已使用',
}[myBargain.value?.status] || ''))
const canHelp = computed(() => helpForBargainId && (!myBargain.value || myBargain.value.id !== helpForBargainId))

async function load() {
  try {
    const [a, m] = await Promise.all([
      promotion.bargainList(),
      promotion.myBargains(),
    ])
    activity.value = (a.data?.data ?? a.data ?? []).find(x => x.id === activityId)
    if (!activity.value) {
      const r2 = await fetch(`/api/mall/promotions/bargain`).then(r => r.json())
      activity.value = (r2.data ?? []).find(x => x.id === activityId)
    }
    myBargain.value = (m.data?.data ?? m.data ?? []).find(b => b.activity_id === activityId)
  } catch (e) {
    showToast(e.message || '加载失败')
  } finally {
    loading.value = false
  }
}

async function start() {
  try {
    const r = await promotion.startBargain(activityId)
    myBargain.value = r.data
    showToast('砍价已发起，快邀请好友帮砍吧')
  } catch (e) { showToast(e.message || '发起失败') }
}

async function help() {
  try {
    const r = await promotion.helpBargain(helpForBargainId)
    const d = r.data
    showDialog({
      title: '助力成功',
      message: d.reached_floor ? '已砍到最低价！' : `成功砍掉 ¥${d.cut}，当前 ¥${d.current_price}`,
    })
  } catch (e) { showToast(e.message || '助力失败') }
}

function share() {
  const url = `${location.origin}/bargain/${activityId}?help=${myBargain.value.id}`
  if (navigator.share) {
    navigator.share({ title: '帮我砍一刀', text: `${activity.value.product.name} 砍到 ¥${currentPrice.value}！`, url })
  } else {
    navigator.clipboard.writeText(url).then(() => showToast('链接已复制，去发给好友吧'))
  }
}

function goPay() {
  router.push(`/checkout?bargain_no=${myBargain.value.bargain_no}`)
}

onMounted(load)
</script>

<style scoped>
.bg-page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }

.banner-wrap { background: #fff; }
.banner { width: 100%; aspect-ratio: 1; }

/* cut-block */
.cut-block {
  position: relative;
  margin: -16px 12px 0;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, #ff7a45 0%, #ff5500 50%, #d9363e 100%);
  color: #fff;
  box-shadow: 0 8px 22px rgba(255, 122, 69, 0.32);
}
.cb-bg { position: absolute; inset: 0; pointer-events: none; }
.cb-c { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.13); }
.cb-c1 { width: 200px; height: 200px; top: -90px; right: -70px; }
.cb-c2 { width: 120px; height: 120px; bottom: -50px; left: -30px; background: rgba(255, 255, 255, 0.08); }
.cb-inner { position: relative; z-index: 1; padding: 20px 18px; text-align: center; }
.cb-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 600;
}
.cb-label {
  font-size: 13px;
  opacity: 0.92;
  margin-top: 10px;
}
.cb-price {
  font-size: 42px;
  font-weight: 800;
  line-height: 1.05;
  margin: 4px 0 6px;
  letter-spacing: -0.5px;
}
.yen { font-size: 20px; font-weight: 600; margin-right: 2px; }
.cb-meta { display: flex; justify-content: center; gap: 12px; font-size: 12px; opacity: 0.92; }
.cb-origin { text-decoration: line-through; }
.cb-floor { background: rgba(0, 0, 0, 0.18); border-radius: 8px; padding: 2px 8px; }

.cb-progress {
  margin-top: 14px;
}
.cb-progress :deep(.van-progress) { }
.cb-progress-txt {
  font-size: 11px;
  margin-top: 4px;
  font-weight: 600;
  text-align: right;
}

/* card */
.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 16px;
  box-shadow: var(--shadow-card);
}
.status-card { padding: 16px; }
.status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.status-text {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-primary);
  margin-bottom: 4px;
}
.status-info {
  font-size: 12px;
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  gap: 2px;
}
.status-info b { color: var(--color-primary); }
.status-cd { font-size: 12px; color: var(--color-primary); font-weight: 600; display: inline; }
.status-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fff5f5, #ffe7e7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-action {
  width: 100%;
  height: 44px;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.help-card {
  display: flex;
  align-items: center;
  gap: 12px;
}
.help-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #fff5f5, #ffe7e7);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.help-text { flex: 1; }
.help-title { font-size: 14px; font-weight: 700; }
.help-tip { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
.btn-help {
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  height: 32px;
  padding: 0 14px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 3px 10px rgba(255, 77, 79, 0.3);
  cursor: pointer;
}

.section-bar {
  font-size: 15px;
  font-weight: 700;
  padding-left: 10px;
  position: relative;
  margin-bottom: 10px;
}
.section-bar::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 14px;
  border-radius: 2px;
  background: var(--grad-red);
}
.prod-name {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 6px;
}
.prod-desc {
  color: var(--color-text-secondary);
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
}
</style>
