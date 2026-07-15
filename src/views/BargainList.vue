<template>
  <div class="page">
    <!-- 渐变头部 -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-title">砍价免费拿</span>
        <van-icon name="share-o" size="20" color="#fff" />
      </div>
      <div class="hero-body">
        <div class="hero-slogan">叫上好友帮砍刀 · 0 元也能拿</div>
      </div>
    </div>

    <van-tabs v-model:active="tab" sticky class="bar-tabs" line-width="20" line-height="3">
      <van-tab title="可砍商品" name="list">
        <Skeleton v-if="loading" variant="product-grid" :rows="6" />
        <van-empty v-else-if="!list.length" description="暂无砍价活动" image-size="100" />
        <div v-else class="grid">
          <div
            v-for="a in list"
            :key="a.id"
            class="card anim-fade-up"
            @click="$router.push(`/bargain/${a.id}`)"
          >
            <div class="img-wrap">
              <van-image :src="a.product?.image" fit="cover" class="img" />
              <span class="discount-badge">
                ↓{{ Math.round((1 - a.floor_price / a.start_price) * 100) }}%
              </span>
            </div>
            <div class="info">
              <div class="name">{{ a.product?.name }}</div>
              <div class="prices">
                <span class="floor">¥{{ a.floor_price }}<small>起</small></span>
                <span class="origin">¥{{ a.start_price }}</span>
              </div>
              <button class="btn-cut">
                <van-icon name="hot-o" />
                立即砍价
              </button>
            </div>
          </div>
        </div>
      </van-tab>

      <van-tab title="我的砍价" name="mine">
        <div v-if="myList.length" class="my">
          <div
            v-for="r in myList"
            :key="r.id"
            class="my-card"
            @click="$router.push(`/bargain/${r.activity_id}`)"
          >
            <div class="my-head">
              <span class="my-no">单号 {{ r.bargain_no }}</span>
              <van-tag :type="statusType(r.status)" round>{{ statusText(r.status) }}</van-tag>
            </div>
            <div class="my-body">
              <div class="my-price-wrap">
                <div class="my-label">当前价格</div>
                <div class="my-price">
                  <span class="yen">¥</span>{{ r.current_price }}
                </div>
              </div>
              <div class="my-meta">
                <van-icon name="friends-o" />
                已助力 <b>{{ r.helped_count }}</b> 人
              </div>
            </div>
          </div>
        </div>
        <van-empty v-else description="还没发起过砍价" image-size="100" />
      </van-tab>
    </van-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  Icon as VanIcon, Image as VanImage, Tag as VanTag,
  Empty as VanEmpty, Tabs as VanTabs, Tab as VanTab,
} from 'vant'
import { promotion } from '@/api/v2'
import Skeleton from '@/components/Skeleton.vue'

const tab = ref('list')
const list = ref([])
const myList = ref([])
const loading = ref(true)

const statusText = (s) => ({
  ongoing: '砍价中',
  success: '已成功',
  expired: '已过期',
  used: '已使用',
}[s] || s)

const statusType = (s) => ({
  ongoing: 'warning',
  success: 'success',
  expired: 'default',
  used: 'primary',
}[s] || 'default')

onMounted(async () => {
  try {
    const [a, b] = await Promise.all([promotion.bargainList(), promotion.myBargains()])
    list.value = a.data?.data ?? a.data ?? []
    myList.value = b.data?.data ?? b.data ?? []
  } finally { loading.value = false }
})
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
  background: linear-gradient(135deg, #ff7a45 0%, #ff4d4f 50%, #ff9d24 100%);
  z-index: 0;
}
.hero-bg::before, .hero-bg::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
}
.hero-bg::before { width: 200px; height: 200px; top: -100px; right: -60px; }
.hero-bg::after { width: 130px; height: 130px; bottom: -50px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.hero-nav, .hero-body { position: relative; z-index: 1; }
.hero-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 36px;
}
.hero-title { font-size: 17px; font-weight: 700; }
.hero-body { padding-top: 8px; }
.hero-slogan { font-size: 13px; opacity: 0.95; }

.bar-tabs {
  margin: 12px;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
}
.bar-tabs :deep(.van-tabs__wrap) { border-radius: 14px 14px 0 0; }

/* grid */
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 12px 0;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 8px;
  box-shadow: var(--shadow-card);
  transition: transform 0.15s ease;
}
.card:active { transform: scale(0.985); }
.img-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
}
.img { width: 100%; height: 100%; }
.img :deep(img) { object-fit: cover; }
.discount-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  background: var(--grad-red);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
}
.info { padding: 6px 4px 2px; }
.name {
  font-size: 13px;
  line-height: 1.35;
  margin: 6px 0;
  height: 36px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.prices {
  margin-bottom: 8px;
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.floor {
  color: var(--color-primary);
  font-weight: 800;
  font-size: 17px;
}
.floor small { font-size: 11px; font-weight: 500; margin-left: 1px; }
.origin {
  color: var(--color-text-secondary);
  text-decoration: line-through;
  font-size: 11px;
}
.btn-cut {
  width: 100%;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  height: 28px;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.25);
  cursor: pointer;
}

/* mine */
.my { padding: 12px 0; display: flex; flex-direction: column; gap: 10px; }
.my-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  box-shadow: var(--shadow-card);
}
.my-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--color-text-secondary);
  padding-bottom: 10px;
  border-bottom: 1px dashed #f2f2f2;
}
.my-no { font-family: ui-monospace, Menlo, monospace; }
.my-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
}
.my-label { font-size: 11px; color: var(--color-text-secondary); }
.my-price {
  color: var(--color-primary);
  font-size: 22px;
  font-weight: 800;
  line-height: 1.1;
  margin-top: 2px;
}
.yen { font-size: 13px; font-weight: 600; margin-right: 1px; }
.my-meta {
  font-size: 12px;
  color: var(--color-text-regular);
  background: var(--color-primary-light);
  border-radius: 999px;
  padding: 5px 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.my-meta b { color: var(--color-primary); }
</style>
