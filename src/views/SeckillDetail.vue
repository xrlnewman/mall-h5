<template>
  <div class="detail-page">
    <van-nav-bar
      :title="$t('promotion.seckill')"
      left-arrow
      @click-left="$router.back()"
      class="nav"
    />

    <div v-if="loading">
      <Skeleton variant="product-detail" />
    </div>
    <template v-else-if="data">
      <div class="banner-wrap">
        <van-image :src="data.product.image" fit="cover" class="banner" />
        <div class="banner-gradient"></div>
      </div>

      <!-- 秒杀价格 block -->
      <div class="price-block">
        <div class="price-bg">
          <span class="pb-circle pb-c1"></span>
          <span class="pb-circle pb-c2"></span>
        </div>
        <div class="pb-inner">
          <div class="pb-tag">
            <van-icon name="fire" />
            <span>限时秒杀</span>
          </div>
          <div class="pb-row">
            <div>
              <div class="pb-price-now">
                <span class="pb-yen">¥</span>{{ data.seckill_price }}
              </div>
              <div class="pb-origin" v-if="data.product?.sales_price > 0">原价 ¥{{ Number(data.product.sales_price).toFixed(2) }}</div>
            </div>
            <div class="pb-count-box">
              <div class="pb-count-label">距结束</div>
              <van-count-down :time="remain" class="pb-cd">
                <template #default="t">
                  <div class="cd-segs">
                    <span class="cd-seg">{{ pad(t.hours) }}</span>
                    <span class="cd-colon">:</span>
                    <span class="cd-seg">{{ pad(t.minutes) }}</span>
                    <span class="cd-colon">:</span>
                    <span class="cd-seg">{{ pad(t.seconds) }}</span>
                  </div>
                </template>
              </van-count-down>
            </div>
          </div>
          <div class="pb-progress-row">
            <van-progress
              :percentage="Math.round((data.sold / data.stock) * 100)"
              color="linear-gradient(90deg,#ffe7d6,#fff)"
              track-color="rgba(255,255,255,0.25)"
              :show-pivot="false"
              stroke-width="10"
            />
            <span class="pb-stock-txt">仅剩 {{ data.stock - data.sold }} 件</span>
          </div>
        </div>
      </div>

      <!-- 商品名/描述 -->
      <div class="card name-card">
        <h3 class="prod-name">{{ data.product.name }}</h3>
        <p class="prod-desc">{{ data.product.description }}</p>
        <div class="meta-row">
          <span class="meta-chip"><van-icon name="shield-o" /> 正品保障</span>
          <span class="meta-chip"><van-icon name="logistics" /> 极速发货</span>
          <span class="meta-chip"><van-icon name="after-sale" /> 7 天退换</span>
        </div>
      </div>

      <!-- 详情图 -->
      <div v-if="data.product.detail_images?.length" class="card detail-card">
        <div class="section-title-bar">商品详情</div>
        <van-image
          v-for="(img, i) in data.product.detail_images"
          :key="i"
          :src="img"
          fit="contain"
          class="detail-img"
        />
      </div>

      <van-action-bar class="bar safe-bottom">
        <van-action-bar-icon icon="cart-o" text="购物车" @click="$router.push('/cart')" />
        <van-action-bar-icon icon="chat-o" text="客服" @click="openIm" />
        <van-action-bar-button
          color="linear-gradient(135deg,#ff4d4f,#ff7a45)"
          :text="snapStatus"
          :loading="snapping"
          :disabled="!canSnap"
          @click="trySnap"
        />
      </van-action-bar>
    </template>

    <!-- 排队中遮罩 -->
    <van-overlay :show="ticketPolling" z-index="9999">
      <div class="ticket-modal">
        <van-loading type="spinner" color="#ff4d4f" size="48" />
        <div class="ticket-msg">{{ pollMsg }}</div>
        <div class="ticket-tip">订单生成中，请勿离开页面</div>
      </div>
    </van-overlay>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NavBar as VanNavBar, Icon as VanIcon, Image as VanImage,
  CountDown as VanCountDown, Progress as VanProgress, Loading as VanLoading, Overlay as VanOverlay,
  ActionBar as VanActionBar, ActionBarButton as VanActionBarButton, ActionBarIcon as VanActionBarIcon,
  showToast, showDialog,
} from 'vant'
import request from '@/utils/request'
import { promotion } from '@/api/v2'
import Skeleton from '@/components/Skeleton.vue'

const route = useRoute()
const router = useRouter()
const id = +route.params.id
const data = ref(null)
const loading = ref(true)
const snapping = ref(false)
const ticketPolling = ref(false)
const pollMsg = ref('正在抢购中...')

const remain = computed(() => data.value
  ? Math.max(0, new Date(data.value.ends_at).getTime() - Date.now())
  : 0)
const canSnap = computed(() => data.value
  && data.value.status === 'active'
  && new Date(data.value.starts_at).getTime() <= Date.now()
  && new Date(data.value.ends_at).getTime() > Date.now()
  && data.value.sold < data.value.stock
)
const snapStatus = computed(() => {
  if (!data.value) return '加载中...'
  if (data.value.sold >= data.value.stock) return '已抢光'
  if (new Date(data.value.starts_at).getTime() > Date.now()) return '即将开始'
  if (new Date(data.value.ends_at).getTime() < Date.now()) return '已结束'
  return '立即抢购'
})

const pad = (n) => String(n).padStart(2, '0')

async function load() {
  try {
    const r = await request.get(`/seckill/${id}/detail`)
    data.value = r.data
  } catch (e) {
    showToast(e.message || '加载失败')
  } finally {
    loading.value = false
  }
}

async function trySnap() {
  if (!canSnap.value || snapping.value) return
  snapping.value = true
  try {
    const r = await request.post(`/seckill/${id}/snap`, { qty: 1 })
    if (!r.data?.ticket_no) {
      showToast('抢购失败')
      return
    }
    ticketPolling.value = true
    pollTicket(r.data.ticket_no, r.data.next_poll_ms || 500)
  } catch (e) {
    showToast(e.message || '抢购失败')
  } finally {
    snapping.value = false
  }
}

async function pollTicket(ticketNo, intervalMs) {
  const maxRetry = 20
  for (let i = 0; i < maxRetry; i++) {
    await new Promise((r) => setTimeout(r, intervalMs))
    pollMsg.value = `订单生成中 ${i + 1}/${maxRetry}...`
    try {
      const r = await request.get(`/seckill/ticket/${ticketNo}`)
      const s = r.data
      if (s.status === 'success') {
        ticketPolling.value = false
        showDialog({ title: '抢购成功', message: '订单已生成，立即支付？' }).then(() => {
          router.replace(`/order/${s.order_id}`)
        })
        return
      }
      if (s.status === 'failed') {
        ticketPolling.value = false
        showToast(s.reason || '抢购失败')
        load()
        return
      }
    } catch (e) {
      // 忽略单次失败
    }
  }
  ticketPolling.value = false
  showToast('订单生成超时，请到"我的订单"查看')
}

function openIm() {
  router.push(`/im/chat?merchant_id=${data.value?.product?.merchant_id || 0}`)
}

let timer = null
onMounted(() => {
  load()
  timer = setInterval(() => {
    if (data.value) load()
  }, 15000)
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 70px;
}
.nav { --van-nav-bar-background: #fff; }

.banner-wrap { position: relative; }
.banner {
  width: 100%;
  aspect-ratio: 1;
  background: #fff;
}
.banner-gradient {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 40px;
  background: linear-gradient(to bottom, transparent, var(--color-bg));
  pointer-events: none;
}

/* 秒杀价格大 banner */
.price-block {
  position: relative;
  margin: -20px 12px 0;
  border-radius: 16px;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 60%, #ff5500 100%);
  color: #fff;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(255, 77, 79, 0.3);
}
.price-bg { position: absolute; inset: 0; pointer-events: none; }
.pb-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
}
.pb-c1 { width: 180px; height: 180px; top: -80px; right: -60px; }
.pb-c2 { width: 120px; height: 120px; bottom: -50px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.pb-inner { position: relative; z-index: 1; padding: 16px 18px; }
.pb-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(0, 0, 0, 0.18);
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 600;
}
.pb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}
.pb-price-now {
  font-size: 34px;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.5px;
}
.pb-yen { font-size: 18px; font-weight: 600; margin-right: 2px; }
.pb-origin {
  font-size: 12px;
  text-decoration: line-through;
  opacity: 0.75;
  margin-top: 4px;
}

.pb-count-box { text-align: right; }
.pb-count-label { font-size: 12px; opacity: 0.9; margin-bottom: 4px; }
.cd-segs { display: flex; align-items: center; gap: 2px; }
.cd-seg {
  display: inline-block;
  min-width: 24px;
  text-align: center;
  background: rgba(0, 0, 0, 0.3);
  color: #fff;
  border-radius: 4px;
  padding: 2px 4px;
  font-weight: 700;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.cd-colon { font-weight: 700; opacity: 0.9; }

.pb-progress-row {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.pb-progress-row :deep(.van-progress) { flex: 1; }
.pb-stock-txt { font-size: 11px; font-weight: 600; }

/* card */
.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 14px 16px;
  box-shadow: var(--shadow-card);
}
.name-card { padding: 16px; }
.prod-name {
  font-size: 17px;
  font-weight: 700;
  margin: 0 0 8px;
  line-height: 1.35;
}
.prod-desc {
  color: var(--color-text-secondary);
  font-size: 13px;
  line-height: 1.6;
  margin: 0 0 12px;
}
.meta-row { display: flex; gap: 8px; flex-wrap: wrap; }
.meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-radius: 4px;
  padding: 3px 8px;
  font-size: 11px;
}
.section-title-bar {
  font-size: 15px;
  font-weight: 700;
  padding-left: 10px;
  position: relative;
  margin-bottom: 12px;
}
.section-title-bar::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 14px;
  border-radius: 2px;
  background: var(--grad-red);
}
.detail-img { display: block; width: 100%; margin-bottom: 4px; }

/* action bar */
.bar {
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
}

/* 排队 modal */
.ticket-modal {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 75%;
  max-width: 320px;
  margin: 40vh auto 0;
  background: #fff;
  border-radius: 16px;
  padding: 30px 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}
.ticket-msg {
  font-size: 16px;
  margin: 16px 0 8px;
  color: var(--color-primary);
  font-weight: 700;
}
.ticket-tip { font-size: 12px; color: var(--color-text-secondary); }
</style>
