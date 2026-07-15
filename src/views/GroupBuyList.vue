<template>
  <div class="page">
    <!-- 渐变头部 -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-title">超值拼团</span>
        <van-icon name="share-o" size="20" color="#fff" />
      </div>
      <div class="hero-body">
        <div class="hero-slogan">人多力量大 · 拼着买更便宜</div>
        <div class="hero-stats">
          <div class="hs-item">
            <div class="hs-num">{{ list.length }}</div>
            <div class="hs-lab">在拼商品</div>
          </div>
          <div class="hs-divider"></div>
          <div class="hs-item">
            <div class="hs-num">{{ totalSold }}</div>
            <div class="hs-lab">已售</div>
          </div>
          <div class="hs-divider"></div>
          <div class="hs-item">
            <div class="hs-num">3</div>
            <div class="hs-lab">最低成团</div>
          </div>
        </div>
      </div>
    </div>

    <Skeleton v-if="loading" variant="product-list" :rows="5" />
    <van-empty v-else-if="!list.length" description="暂无拼团活动" image-size="100" />
    <div v-else class="list">
      <div
        v-for="item in list"
        :key="item.id"
        class="gb-card anim-fade-up"
        @click="$router.push(`/group-buy/${item.id}`)"
      >
        <div class="img-wrap">
          <van-image :src="item.product?.image" fit="cover" class="img" />
          <span class="badge">{{ item.group_size }}人团</span>
        </div>
        <div class="info">
          <div class="name">{{ item.product?.name || item.name }}</div>
          <div class="sold-row">
            <span class="sold-tag">
              <van-icon name="fire-o" />
              已拼 {{ item.sold }} 件
            </span>
          </div>
          <div class="bottom-row">
            <div class="price-wrap">
              <div class="price-now">
                <span class="yen">¥</span>{{ item.group_price }}
              </div>
              <span class="origin" v-if="item.product?.sales_price > 0">¥{{ Number(item.product.sales_price).toFixed(2) }}</span>
            </div>
            <button class="btn-buy" @click.stop="$router.push(`/group-buy/${item.id}`)">
              去开团
              <van-icon name="arrow" size="12" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Empty as VanEmpty, Icon as VanIcon, Image as VanImage } from 'vant'
import { promotion } from '@/api/v2'
import Skeleton from '@/components/Skeleton.vue'

const list = ref([])
const loading = ref(true)

const totalSold = computed(() => list.value.reduce((s, x) => s + (x.sold || 0), 0))

onMounted(async () => {
  try {
    const r = await promotion.groupBuyList()
    list.value = r.data?.data ?? r.data ?? []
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
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 12px 26px;
  color: #fff;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ff5e62 0%, #ff4d4f 60%, #ff7a45 100%);
  z-index: 0;
}
.hero-bg::before, .hero-bg::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.13);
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
  margin-top: 14px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 14px;
  padding: 12px 8px;
  backdrop-filter: blur(6px);
}
.hs-item { flex: 1; text-align: center; }
.hs-num { font-size: 19px; font-weight: 800; }
.hs-lab { font-size: 11px; opacity: 0.9; margin-top: 2px; }
.hs-divider { width: 1px; height: 22px; background: rgba(255, 255, 255, 0.3); }

/* list */
.list { padding: 12px; display: flex; flex-direction: column; gap: 10px; }

.gb-card {
  display: flex;
  gap: 12px;
  background: #fff;
  border-radius: 14px;
  padding: 12px;
  box-shadow: var(--shadow-card);
  transition: transform 0.15s ease;
}
.gb-card:active { transform: scale(0.985); }

.img-wrap {
  position: relative;
  width: 110px;
  height: 110px;
  flex-shrink: 0;
  border-radius: 10px;
  overflow: hidden;
  background: #f5f5f5;
}
.img { width: 100%; height: 100%; }
.img :deep(img) { object-fit: cover; }
.badge {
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

.info {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}
.name {
  font-size: 14px;
  line-height: 1.4;
  font-weight: 500;
  max-height: 40px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.sold-row { margin: 6px 0; }
.sold-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: var(--color-orange-soft);
  color: var(--color-orange);
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
}
.bottom-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
.price-wrap { display: flex; align-items: baseline; gap: 6px; }
.price-now {
  color: var(--color-primary);
  font-size: 20px;
  font-weight: 800;
  line-height: 1;
}
.yen { font-size: 13px; font-weight: 600; margin-right: 1px; }
.origin {
  color: var(--color-text-secondary);
  text-decoration: line-through;
  font-size: 12px;
}
.btn-buy {
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  box-shadow: 0 3px 10px rgba(255, 77, 79, 0.3);
  cursor: pointer;
}
</style>
