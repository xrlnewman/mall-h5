<template>
  <div class="page">
    <!-- 渐变头部 -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-title">积分商城</span>
        <van-icon name="orders-o" size="20" color="#fff" @click="$router.push('/member')" />
      </div>
      <div class="hero-body">
        <div class="balance-row">
          <div class="balance-left">
            <div class="bl-label">
              <van-icon name="medal-o" />
              我的积分
            </div>
            <div class="bl-num">{{ user?.points || 0 }}</div>
          </div>
          <button class="bl-btn" @click="$router.push('/member')">
            积分明细
            <van-icon name="arrow" size="12" />
          </button>
        </div>
      </div>
    </div>

    <Skeleton v-if="loading" variant="product-grid" :rows="6" />
    <van-empty v-else-if="!list.length" description="暂无可兑商品" image-size="100" />
    <div v-else class="grid">
      <div
        v-for="p in list"
        :key="p.id"
        class="card anim-fade-up"
        @click="$router.push(`/points/products/${p.id}`)"
      >
        <div class="img-wrap">
          <van-image :src="p.image" fit="cover" class="img" />
          <span class="hot-badge" v-if="p.exchanged > 50">
            <van-icon name="fire" /> 热兑
          </span>
        </div>
        <div class="info">
          <div class="name">{{ p.name }}</div>
          <div class="price-row">
            <div class="price">
              <span class="pts">{{ p.points_required }}</span>
              <span class="pts-lab">积分</span>
              <span v-if="+p.cash_required > 0" class="plus">+¥{{ p.cash_required }}</span>
            </div>
          </div>
          <div class="bottom-row">
            <span class="stock">剩 {{ p.stock - p.exchanged }} 件</span>
            <button class="btn-exchange">兑换</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Empty as VanEmpty, Icon as VanIcon, Image as VanImage } from 'vant'
import request from '@/utils/request'
import { useUserStore } from '@/stores/user'
import Skeleton from '@/components/Skeleton.vue'

const userStore = useUserStore()
const user = computed(() => userStore.info)
const list = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const r = await request.get('/points-mall/products')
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
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 16px 26px;
  color: #fff;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ffb800 0%, #ff7a45 60%, #ff4d4f 100%);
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
.balance-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.balance-left { display: flex; flex-direction: column; gap: 2px; }
.bl-label {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 13px;
  opacity: 0.95;
}
.bl-num {
  font-size: 36px;
  font-weight: 800;
  line-height: 1.1;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}
.bl-btn {
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  padding: 7px 14px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

/* grid */
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 12px;
}

.card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
  transition: transform 0.15s ease;
}
.card:active { transform: scale(0.985); }
.img-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  background: #f5f5f5;
  overflow: hidden;
}
.img { width: 100%; height: 100%; }
.img :deep(img) { object-fit: cover; }
.hot-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  background: var(--grad-red);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 999px;
}

.info { padding: 8px 10px 10px; }
.name {
  font-size: 13px;
  line-height: 1.35;
  height: 36px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-weight: 500;
}
.price-row { margin: 6px 0; }
.price { display: flex; align-items: baseline; gap: 2px; }
.pts {
  color: var(--color-orange);
  font-size: 17px;
  font-weight: 800;
}
.pts-lab {
  color: var(--color-orange);
  font-size: 11px;
  font-weight: 600;
}
.plus {
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 600;
  margin-left: 4px;
}
.bottom-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.stock {
  font-size: 11px;
  color: var(--color-text-secondary);
}
.btn-exchange {
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.25);
}
</style>
