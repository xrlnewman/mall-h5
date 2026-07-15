<template>
  <div class="page" v-if="shop">
    <!-- 顶部 hero -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hn-title">店铺主页</span>
        <van-icon name="share-o" size="20" color="#fff" />
      </div>

      <div class="hero-shop">
        <van-image
          :src="shop.merchant.logo || 'https://picsum.photos/seed/shop' + shop.merchant.id + '/120/120'"
          width="64"
          height="64"
          round
          class="shop-logo"
        />
        <div class="shop-info">
          <div class="shop-name">{{ shop.merchant.name }}</div>
          <div class="shop-stats">
            <span><van-icon name="goods-collect-o" /> {{ shop.product_count }} 商品</span>
            <span><van-icon name="cart-o" /> {{ shop.order_count }} 成交</span>
          </div>
        </div>
        <button class="follow-btn" :class="{ followed: shop.followed }" @click="toggleFollow">
          <van-icon :name="shop.followed ? 'success' : 'plus'" />
          {{ shop.followed ? '已关注' : '关注' }}
        </button>
      </div>
    </div>

    <!-- 商品 grid -->
    <div class="section-head">
      <div class="sh-title">全部商品</div>
      <div class="sh-count">{{ products.length }} 件</div>
    </div>

    <van-empty v-if="!products.length" description="店铺暂无商品" image-size="100" />
    <div v-else class="grid">
      <ProductCard
        v-for="p in products"
        :key="p.id"
        :product="p"
        @click="$router.push(`/product/${p.id}`)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import {
  Image as VanImage, Icon as VanIcon, Empty as VanEmpty,
  showSuccessToast,
} from 'vant';
import ProductCard from '@/components/ProductCard.vue';
import { shopApi, favoriteApi } from '@/api';

const route = useRoute();
const shop = ref(null);
const products = ref([]);

onMounted(async () => {
  shop.value = await shopApi.detail(route.params.id);
  products.value = (await shopApi.products(route.params.id)).data;
});

async function toggleFollow() {
  if (shop.value.followed) await favoriteApi.remove('shop', shop.value.merchant.id);
  else await favoriteApi.add('shop', shop.value.merchant.id);
  shop.value.followed = !shop.value.followed;
  showSuccessToast(shop.value.followed ? '已关注' : '已取消');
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
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 12px 20px;
  color: #fff;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 60%, #ffb800 100%);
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

.hero-nav, .hero-shop { position: relative; z-index: 1; }
.hero-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 36px;
}
.hn-title { font-size: 17px; font-weight: 700; }

.hero-shop {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
}
.shop-logo {
  border: 3px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.shop-info { flex: 1; min-width: 0; }
.shop-name {
  font-size: 18px;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.shop-stats {
  margin-top: 4px;
  display: flex;
  gap: 12px;
  font-size: 12px;
  opacity: 0.92;
}
.shop-stats span {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.follow-btn {
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.follow-btn.followed {
  background: rgba(0, 0, 0, 0.18);
  border-color: rgba(255, 255, 255, 0.18);
}

/* section head */
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 14px 16px 8px;
  margin-top: 8px;
}
.sh-title {
  font-size: 15px;
  font-weight: 700;
  padding-left: 10px;
  position: relative;
}
.sh-title::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 13px;
  border-radius: 2px;
  background: var(--grad-red);
}
.sh-count { font-size: 12px; color: var(--color-text-secondary); }

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 0 12px 8px;
}
</style>
