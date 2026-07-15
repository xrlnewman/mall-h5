<template>
  <div class="page">
    <!-- 顶部吸顶搜索栏 -->
    <div class="top-bar gradient-red">
      <div class="location">
        <van-icon name="location-o" />
        <span class="loc-name">上海</span>
        <van-icon name="arrow-down" size="10" />
      </div>
      <div class="search-box" @click="$router.push('/search')">
        <van-icon name="search" size="14" />
        <span>搜索商品 · 品牌 · 店铺</span>
      </div>
      <van-icon name="scan" size="20" class="scan-icon" />
    </div>

    <!-- 轮播 -->
    <div class="banner-wrap">
      <van-swipe
        v-if="data.banners?.length"
        :autoplay="3500"
        lazy-render
        indicator-color="#ff4d4f"
        class="swipe"
      >
        <van-swipe-item v-for="b in data.banners" :key="b.id" @click="onBannerClick(b)">
          <img :src="b.image" class="banner-img" />
        </van-swipe-item>
      </van-swipe>
      <div v-else class="banner-placeholder">
        <div class="ph-title">🎁 欢迎来到 Mall 商城</div>
        <div class="ph-sub">每天好货 · 限时秒杀 · 满减优惠</div>
      </div>
    </div>

    <!-- 公告条 -->
    <div class="notice-bar">
      <van-icon name="volume-o" />
      <van-notice-bar
        :scrollable="false"
        :left-icon="''"
        background="transparent"
        color="#ff7a45"
        text="新人专享：注册即得 100 元红包礼包，限时领取！"
      />
    </div>

    <!-- 分类宫格 -->
    <div class="cat-grid card-flat">
      <div
        v-for="c in (data.featured_categories || defaultCats)"
        :key="c.id || c.name"
        class="cat-item"
        @click="c.id ? $router.push(`/products?category_id=${c.id}`) : null"
      >
        <div class="cat-icon" :style="{ background: c.bg || randomBg(c.name) }">
          <span v-if="c.emoji">{{ c.emoji }}</span>
          <img v-else-if="c.image" :src="c.image" />
          <span v-else>{{ c.icon || '🛍️' }}</span>
        </div>
        <span class="cat-label">{{ c.name }}</span>
      </div>
    </div>

    <!-- 快捷入口卡片 -->
    <div class="quick-row">
      <div class="quick-card grad-seckill" @click="$router.push('/seckill')">
        <div class="qc-title">限时秒杀</div>
        <div class="qc-sub">整点开抢</div>
        <div class="qc-emoji">⚡</div>
      </div>
      <div class="quick-card grad-group" @click="$router.push('/group-buy')">
        <div class="qc-title">拼团狂欢</div>
        <div class="qc-sub">2 人成团</div>
        <div class="qc-emoji">👥</div>
      </div>
      <div class="quick-card grad-bargain" @click="$router.push('/bargain')">
        <div class="qc-title">砍价免单</div>
        <div class="qc-sub">邀友助力</div>
        <div class="qc-emoji">🪓</div>
      </div>
      <div class="quick-card grad-points" @click="$router.push('/points-mall')">
        <div class="qc-title">积分兑换</div>
        <div class="qc-sub">0 元购</div>
        <div class="qc-emoji">🎁</div>
      </div>
    </div>

    <!-- 秒杀模块 -->
    <div class="seckill-section card-flat">
      <div class="sk-head">
        <div class="sk-left">
          <span class="sk-title">⚡ 限时秒杀</span>
          <span class="sk-tag">每天 9 点开抢</span>
        </div>
        <div class="sk-right" @click="$router.push('/seckill')">
          全部
          <van-icon name="arrow" />
        </div>
      </div>
      <div class="sk-scroll">
        <div
          v-for="p in (data.hot_products || []).slice(0, 6)"
          :key="'sk-' + p.id"
          class="sk-item"
          @click="$router.push(`/product/${p.id}`)"
        >
          <img :src="p.image || 'https://placehold.co/200x200?text=Hot'" />
          <div class="sk-price">¥{{ Number(p.promotion_price || p.sales_price || 0).toFixed(0) }}</div>
          <div class="sk-origin">¥{{ Number(p.sales_price || 0).toFixed(0) }}</div>
        </div>
      </div>
    </div>

    <!-- 新品推荐 -->
    <div v-if="data.new_products?.length" class="new-section">
      <div class="section-title section-title-bar">
        <span>✨ 新品上架</span>
        <span class="more" @click="$router.push('/products?sort=newest')">查看全部 ›</span>
      </div>
      <div class="h-scroll">
        <div
          v-for="p in data.new_products.slice(0, 10)"
          :key="'new-' + p.id"
          class="h-item"
          @click="$router.push(`/product/${p.id}`)"
        >
          <img :src="p.image || 'https://placehold.co/200x200?text=New'" />
          <div class="h-name">{{ p.name }}</div>
          <div class="h-price">¥{{ Number(p.promotion_price || p.sales_price || 0).toFixed(2) }}</div>
        </div>
      </div>
    </div>

    <!-- 猜你喜欢 -->
    <div class="section-title section-title-bar like-title">
      <span>🔥 猜你喜欢</span>
    </div>
    <div class="goods-grid">
      <Skeleton v-if="!data.hot_products" variant="product-grid" :rows="6" />
      <template v-else>
        <ProductCard
          v-for="p in (data.hot_products || [])"
          :key="p.id"
          :product="p"
          @click="$router.push(`/product/${p.id}`)"
        />
      </template>
    </div>

    <div v-if="data.hot_products?.length === 0" class="empty-wrap">
      <div class="empty-icon">🛍️</div>
      <div>暂时没有推荐商品</div>
    </div>

    <div class="bottom-tip">— 已经到底了 —</div>

    <TabBar />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Search as VanSearch,
  Swipe as VanSwipe,
  SwipeItem as VanSwipeItem,
  Icon as VanIcon,
  NoticeBar as VanNoticeBar,
} from 'vant';
import TabBar from '@/components/TabBar.vue';
import ProductCard from '@/components/ProductCard.vue';
import Skeleton from '@/components/Skeleton.vue';
import { homeApi } from '@/api';

const router = useRouter();
const data = ref({});

const defaultCats = [
  { name: '女装', emoji: '👗', bg: 'linear-gradient(135deg,#ffd1d1,#ff7a8a)' },
  { name: '男装', emoji: '👔', bg: 'linear-gradient(135deg,#cfe4ff,#5b9bff)' },
  { name: '美妆', emoji: '💄', bg: 'linear-gradient(135deg,#ffd6e8,#ff7eb5)' },
  { name: '数码', emoji: '📱', bg: 'linear-gradient(135deg,#d3f1ff,#43c2ff)' },
  { name: '家电', emoji: '🏠', bg: 'linear-gradient(135deg,#fff0c2,#ffb800)' },
  { name: '食品', emoji: '🍪', bg: 'linear-gradient(135deg,#ffe0c2,#ff7a45)' },
  { name: '母婴', emoji: '🍼', bg: 'linear-gradient(135deg,#ffe4f1,#ff8fc1)' },
  { name: '运动', emoji: '⚽', bg: 'linear-gradient(135deg,#d8f5e3,#52c46a)' },
  { name: '图书', emoji: '📚', bg: 'linear-gradient(135deg,#e0d6ff,#7367f0)' },
  { name: '更多', emoji: '⋯', bg: 'linear-gradient(135deg,#eef0f3,#bbc1cc)' },
];

const bgPool = [
  'linear-gradient(135deg,#ffd1d1,#ff7a8a)',
  'linear-gradient(135deg,#cfe4ff,#5b9bff)',
  'linear-gradient(135deg,#fff0c2,#ffb800)',
  'linear-gradient(135deg,#ffe0c2,#ff7a45)',
  'linear-gradient(135deg,#d8f5e3,#52c46a)',
  'linear-gradient(135deg,#e0d6ff,#7367f0)',
];
function randomBg(seed = '') {
  let s = 0;
  for (let i = 0; i < seed.length; i++) s += seed.charCodeAt(i);
  return bgPool[s % bgPool.length];
}

onMounted(async () => {
  try {
    data.value = await homeApi.index();
  } catch (e) {
    data.value = { hot_products: [], new_products: [], featured_categories: [] };
  }
});

function onBannerClick(b) {
  if (b.link_type === 'product') router.push(`/product/${b.link_value}`);
  else if (b.link_type === 'category') router.push(`/products?category_id=${b.link_value}`);
  else if (b.link_type === 'url') location.href = b.link_value;
}
</script>

<style scoped>
.page {
  padding-bottom: 70px;
  min-height: 100vh;
  background: linear-gradient(180deg, #fff5f5 0px, #fff5f5 220px, #f7f8fa 380px, #f7f8fa 100%);
}

/* 顶部搜索栏 */
.top-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: calc(env(safe-area-inset-top, 0px) + 10px) 12px 12px;
  position: sticky;
  top: 0;
  z-index: 10;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 100%);
  color: #fff;
}
.location {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 13px;
  flex-shrink: 0;
}
.loc-name { font-weight: 600; }
.search-box {
  flex: 1;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 999px;
  padding: 7px 14px;
  font-size: 13px;
  color: #969799;
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}
.search-box .van-icon { color: #ff4d4f; }
.scan-icon { color: #fff; }

/* 轮播 */
.banner-wrap { padding: 12px 12px 4px; }
.swipe { border-radius: 12px; overflow: hidden; box-shadow: 0 6px 18px rgba(255, 77, 79, 0.18); }
.banner-img { width: 100%; height: 150px; object-fit: cover; display: block; }
.banner-placeholder {
  height: 150px;
  background: linear-gradient(135deg, #ff4d4f, #ff7a45);
  color: #fff;
  border-radius: 12px;
  padding: 28px 24px;
  box-shadow: 0 6px 18px rgba(255, 77, 79, 0.25);
}
.ph-title { font-size: 22px; font-weight: 800; }
.ph-sub { font-size: 13px; opacity: 0.9; margin-top: 8px; }

/* 公告 */
.notice-bar {
  display: flex;
  align-items: center;
  background: #fff8e6;
  margin: 8px 12px;
  padding: 0 10px;
  border-radius: 999px;
  color: #ff7a45;
  font-size: 12px;
  height: 30px;
}
.notice-bar :deep(.van-notice-bar) {
  flex: 1;
  min-width: 0;
  height: 30px;
  padding: 0 8px;
}

/* 分类九宫格 */
.cat-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px 0;
  margin: 8px 12px 0;
  padding: 14px 8px;
  border-radius: 14px;
}
.cat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.cat-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}
.cat-icon img { width: 100%; height: 100%; object-fit: cover; }
.cat-label { font-size: 12px; color: #323233; }

/* 快捷入口 */
.quick-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 12px;
}
.quick-card {
  position: relative;
  border-radius: 14px;
  padding: 14px 10px 14px 12px;
  color: #fff;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  min-height: 72px;
}
.qc-title { font-size: 13px; font-weight: 700; line-height: 1.2; }
.qc-sub { font-size: 10px; opacity: 0.92; margin-top: 4px; }
.qc-emoji {
  position: absolute;
  right: 4px;
  bottom: 0;
  font-size: 38px;
  opacity: 0.32;
}
.grad-seckill { background: linear-gradient(135deg, #ff4d4f, #ff7a45); }
.grad-group { background: linear-gradient(135deg, #ff7a45, #ffb800); }
.grad-bargain { background: linear-gradient(135deg, #7367f0, #ce9ffc); }
.grad-points { background: linear-gradient(135deg, #07c160, #2dd4a0); }

/* 秒杀 */
.seckill-section {
  margin: 12px;
  padding: 14px 12px 12px;
  border-radius: 14px;
  background: linear-gradient(135deg, #fff5f5, #ffffff 60%);
  border: 1px solid #ffe0e0;
}
.sk-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.sk-left { display: flex; align-items: baseline; gap: 8px; }
.sk-title { font-size: 16px; font-weight: 800; color: #ff4d4f; }
.sk-tag { font-size: 11px; color: #999; }
.sk-right { font-size: 12px; color: #ff7a45; display: flex; align-items: center; gap: 2px; }

.sk-scroll {
  display: flex;
  overflow-x: auto;
  gap: 10px;
  scrollbar-width: none;
  scroll-snap-type: x mandatory;
}
.sk-scroll::-webkit-scrollbar { display: none; }
.sk-item {
  flex: 0 0 80px;
  text-align: center;
  scroll-snap-align: start;
}
.sk-item img {
  width: 80px;
  height: 80px;
  border-radius: 10px;
  object-fit: cover;
  background: #f5f5f5;
}
.sk-price {
  color: #ff4d4f;
  font-weight: 800;
  font-size: 14px;
  margin-top: 4px;
}
.sk-origin {
  color: #999;
  text-decoration: line-through;
  font-size: 10px;
}

/* 新品 横向滚动 */
.new-section { margin-top: 8px; }
.h-scroll {
  display: flex;
  overflow-x: auto;
  gap: 10px;
  padding: 0 12px 8px;
  scrollbar-width: none;
}
.h-scroll::-webkit-scrollbar { display: none; }
.h-item {
  flex: 0 0 120px;
  background: #fff;
  border-radius: 10px;
  padding: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
}
.h-item img {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f5f5;
}
.h-name {
  font-size: 12px;
  line-height: 1.3;
  margin-top: 6px;
  height: 32px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.h-price { color: #ff4d4f; font-weight: 700; font-size: 14px; margin-top: 2px; }

/* 猜你喜欢 */
.like-title { padding-top: 14px; }
.goods-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 0 12px;
}

.bottom-tip {
  text-align: center;
  font-size: 12px;
  color: #c8c9cc;
  padding: 24px 0 8px;
}

@media (min-width: 768px) {
  .cat-grid { grid-template-columns: repeat(10, 1fr); }
  .goods-grid { grid-template-columns: repeat(3, 1fr); }
  .quick-row { grid-template-columns: repeat(8, 1fr); }
}
</style>
