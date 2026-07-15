<template>
  <div class="page" v-if="product">
    <!-- 顶部图轮播 -->
    <div class="hero-wrap">
      <van-swipe v-if="product.images?.length" :autoplay="3500" indicator-color="#fff" class="hero-swipe">
        <van-swipe-item v-for="(img, i) in product.images" :key="i">
          <img :src="img" class="hero-img" />
        </van-swipe-item>
      </van-swipe>
      <img v-else-if="product.image" :src="product.image" class="hero-img" />
      <div v-else class="hero-img hero-placeholder">📦</div>

      <!-- 顶部浮层导航 -->
      <div class="hero-nav">
        <div class="hn-btn" @click="$router.back()">
          <van-icon name="arrow-left" size="18" color="#fff" />
        </div>
        <div class="hn-btn" @click="$router.push('/home')">
          <van-icon name="wap-home-o" size="18" color="#fff" />
        </div>
      </div>
    </div>

    <!-- 价格区块 -->
    <div class="price-card">
      <div class="price-row">
        <span class="price-now">
          ¥<span class="price-now-num">{{ Number(product.promotion_price || product.sales_price || 0).toFixed(2) }}</span>
        </span>
        <span v-if="hasPromotion" class="price-origin">¥{{ Number(product.sales_price).toFixed(2) }}</span>
        <span v-if="hasPromotion" class="promo-badge">促销</span>
      </div>
      <div class="meta-row">
        <span class="meta">已售 {{ product.sales_count || 0 }} 件</span>
        <span class="meta">库存 {{ totalStock }}</span>
        <span class="meta">★ {{ product.rating || 5.0 }}</span>
      </div>
      <h2 class="name">{{ product.name }}</h2>
      <div v-if="product.spec" class="spec">{{ product.spec }}</div>
      <div class="tag-line">
        <span class="tag-item">正品保障</span>
        <span class="tag-item">极速发货</span>
        <span class="tag-item">7 天无理由</span>
        <span class="tag-item">运费险</span>
      </div>
    </div>

    <!-- SKU 选择行 -->
    <div class="action-cell" @click="showSku = true">
      <div class="ac-label">已选</div>
      <div class="ac-value">{{ selectedSkuText }}</div>
      <van-icon name="arrow" color="#969799" />
    </div>
    <div class="action-cell" @click="$router.push(`/shop/${product.merchant_id}`)">
      <div class="ac-label">店铺</div>
      <div class="ac-value">
        <span class="shop-icon">🏬</span>
        {{ product.merchant?.name || '官方店铺' }}
      </div>
      <van-icon name="arrow" color="#969799" />
    </div>

    <!-- Tabs -->
    <div class="tabs-wrap">
      <van-tabs v-model:active="activeTab" sticky offset-top="0" line-width="20" line-height="3" title-active-color="#ff4d4f">
        <van-tab title="详情">
          <div class="section" v-html="product.description || '<p style=\'text-align:center;color:#999;padding:40px 0;\'>暂无详细介绍</p>'" />
        </van-tab>
        <van-tab :title="reviewTotal ? `评价 (${reviewTotal})` : '评价'">
          <div class="section reviews-section">
            <Skeleton v-if="reviewLoading && !reviews.length" variant="text" :rows="5" />
            <template v-else-if="reviews.length">
              <div v-for="rv in reviews" :key="rv.id" class="rv-card">
                <div class="rv-head">
                  <img class="rv-avatar" :src="reviewAvatar(rv)" />
                  <div class="rv-user">
                    <div class="rv-name">{{ reviewName(rv) }}</div>
                    <van-rate :model-value="Number(rv.rating || rv.star || 5)" readonly size="13" color="#ff9d24" void-color="#e8e8e8" />
                  </div>
                  <span class="rv-time">{{ formatTime(rv.created_at) }}</span>
                </div>
                <p v-if="rv.content" class="rv-content">{{ rv.content }}</p>
                <div v-if="reviewImages(rv).length" class="rv-imgs">
                  <img
                    v-for="(img, ri) in reviewImages(rv)"
                    :key="ri"
                    :src="img"
                    class="rv-img"
                    @click="previewImages(reviewImages(rv), ri)"
                  />
                </div>
                <div v-if="rv.spec || rv.sku_name" class="rv-spec">规格：{{ rv.spec || rv.sku_name }}</div>
              </div>
              <div class="rv-more">
                <van-loading v-if="reviewLoading" size="18" color="#ff4d4f">加载中…</van-loading>
                <span v-else-if="reviewFinished" class="rv-end">— 没有更多评价 —</span>
                <button v-else class="rv-more-btn" @click="loadReviews">查看更多评价</button>
              </div>
            </template>
            <div v-else class="empty-tab">
              <div class="empty-icon">💬</div>
              <div>暂无评价</div>
            </div>
          </div>
        </van-tab>
        <van-tab title="推荐">
          <div class="section recommend-section">
            <Skeleton v-if="recommendLoading && !recommends.length" variant="product-grid" :rows="4" />
            <div v-else-if="recommends.length" class="recommend-grid">
              <ProductCard
                v-for="rp in recommends"
                :key="rp.id"
                :product="rp"
                @click="goProduct(rp.id)"
              />
            </div>
            <div v-else class="empty-tab">
              <div class="empty-icon">✨</div>
              <div>暂无推荐商品</div>
            </div>
          </div>
        </van-tab>
      </van-tabs>
    </div>

    <div class="bottom-tip">— 已经到底了 —</div>

    <!-- 底部 sticky 工具栏 -->
    <div class="bottom-bar">
      <div class="bb-icon" @click="$router.push(`/im/chat?merchant_id=${product.merchant_id || 0}`)">
        <van-icon name="service-o" size="20" />
        <span>客服</span>
      </div>
      <div class="bb-icon" @click="$router.push(`/shop/${product.merchant_id}`)">
        <van-icon name="shop-o" size="20" />
        <span>店铺</span>
      </div>
      <div class="bb-icon" @click="toggleFavorite">
        <van-icon :name="isFavorite ? 'like' : 'like-o'" size="20" :color="isFavorite ? '#ff4d4f' : ''" />
        <span :class="{ active: isFavorite }">{{ isFavorite ? '已藏' : '收藏' }}</span>
      </div>
      <button class="bb-btn btn-cart" @click="addCart">加入购物车</button>
      <button class="bb-btn btn-buy" @click="buyNow">立即购买</button>
    </div>

    <!-- SKU action sheet -->
    <van-action-sheet v-model:show="showSku" :close-on-click-overlay="true">
      <div class="sku-sheet">
        <div class="sku-head">
          <img :src="product.image || product.images?.[0]" class="sku-img" />
          <div class="sku-info">
            <div class="sku-price">¥{{ Number(product.promotion_price || product.sales_price || 0).toFixed(2) }}</div>
            <div class="sku-stock">库存 {{ totalStock }}</div>
            <div class="sku-selected">{{ selectedSkuText }}</div>
          </div>
          <van-icon name="cross" size="20" class="sku-close" @click="showSku = false" />
        </div>
        <div class="sku-body">
          <template v-if="product.variants?.length">
            <div v-for="(attr, key) in skuAttrs" :key="key" class="sku-group">
              <div class="sku-group-label">{{ key }}</div>
              <div class="sku-options">
                <span
                  v-for="opt in attr"
                  :key="opt"
                  class="sku-opt"
                  :class="{ on: selectedAttrs[key] === opt }"
                  @click="selectedAttrs[key] = opt"
                >{{ opt }}</span>
              </div>
            </div>
          </template>
          <div class="sku-group">
            <div class="sku-group-label">数量</div>
            <van-stepper v-model="qty" min="1" :max="totalStock || 99" />
          </div>
        </div>
        <div class="sku-foot">
          <button class="btn-cart" @click="addCart">加入购物车</button>
          <button class="btn-buy" @click="buyNow">立即购买</button>
        </div>
      </div>
    </van-action-sheet>
  </div>

  <div v-else-if="loadFailed" class="loading-page">
    <van-empty image="error" description="商品加载失败或已下架">
      <button class="retry-btn" @click="$router.back()">返回</button>
    </van-empty>
  </div>

  <div v-else class="detail-skeleton">
    <Skeleton variant="product-detail" />
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Swipe as VanSwipe, SwipeItem as VanSwipeItem,
  Icon as VanIcon, Tabs as VanTabs, Tab as VanTab, Rate as VanRate,
  ActionSheet as VanActionSheet, Stepper as VanStepper, Loading as VanLoading, Empty as VanEmpty,
  showSuccessToast, showImagePreview,
} from 'vant';
import { productApi, cartApi, favoriteApi } from '@/api';
import ProductCard from '@/components/ProductCard.vue';
import Skeleton from '@/components/Skeleton.vue';

const route = useRoute();
const router = useRouter();
const product = ref(null);
const totalStock = ref(0);
const isFavorite = ref(false);
const showSku = ref(false);
const activeTab = ref(0);
const qty = ref(1);
const loadFailed = ref(false);
const selectedAttrs = reactive({});

// 评价 tab
const reviews = ref([]);
const reviewTotal = ref(0);
const reviewPage = ref(0);
const reviewLoading = ref(false);
const reviewFinished = ref(false);
// 推荐 tab
const recommends = ref([]);
const recommendLoading = ref(false);
const recommendLoaded = ref(false);

onMounted(async () => {
  try {
    const d = await productApi.detail(route.params.id);
    product.value = d?.product || null;
    totalStock.value = d?.total_stock || 0;
    isFavorite.value = !!d?.is_favorite;
    if (!product.value) loadFailed.value = true;
  } catch {
    loadFailed.value = true;
  }
});

// tab 切换时懒加载评价(1) / 推荐(2)
watch(activeTab, (i) => {
  if (i === 1 && !reviews.value.length && !reviewFinished.value) loadReviews();
  if (i === 2 && !recommendLoaded.value) loadRecommends();
});

function formatTime(t) {
  if (!t) return '';
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function reviewAvatar(rv) {
  if (rv.is_anonymous) return `https://picsum.photos/seed/anon${rv.id || 0}/80`;
  return rv.user?.avatar || rv.avatar
    || `https://picsum.photos/seed/u${rv.user?.id || rv.id || 0}/80`;
}
function reviewName(rv) {
  if (rv.is_anonymous) return '匿名用户';
  return rv.user?.nickname || rv.nickname || '匿名用户';
}
function reviewImages(rv) {
  const imgs = rv.images || [];
  return Array.isArray(imgs) ? imgs.filter(Boolean) : [];
}
function previewImages(images, start) {
  showImagePreview({ images, startPosition: start });
}

async function loadReviews() {
  if (reviewLoading.value || reviewFinished.value) return;
  reviewLoading.value = true;
  reviewPage.value++;
  try {
    const res = await productApi.reviews(route.params.id, { page: reviewPage.value, per_page: 10 });
    // 后端返回 { list: 分页器, stats: {total,avg,distribution} }
    // 兼容:整体即分页器、或纯数组
    const pager = res?.list ?? res ?? {};
    const rows = pager?.data ?? (Array.isArray(res) ? res : []);
    reviews.value.push(...(Array.isArray(rows) ? rows : []));
    reviewTotal.value = res?.stats?.total ?? pager?.total ?? reviews.value.length;
    const cur = pager?.current_page;
    const last = pager?.last_page;
    if (!Array.isArray(rows) || !rows.length || (cur != null && last != null && cur >= last)) {
      reviewFinished.value = true;
    }
  } catch {
    reviewFinished.value = true;
  } finally {
    reviewLoading.value = false;
  }
}

async function loadRecommends() {
  if (recommendLoading.value) return;
  recommendLoading.value = true;
  try {
    const res = await productApi.recommend(route.params.id);
    const rows = res?.data ?? res ?? [];
    recommends.value = Array.isArray(rows) ? rows : [];
  } catch {
    recommends.value = [];
  } finally {
    recommendLoaded.value = true;
    recommendLoading.value = false;
  }
}

function goProduct(id) {
  if (!id || id === product.value?.id) return;
  router.push(`/product/${id}`);
}

const hasPromotion = computed(() => {
  return !!product.value?.promotion_price
    && Number(product.value.promotion_price) > 0
    && Number(product.value.promotion_price) < Number(product.value.sales_price || 0);
});

// 从 variants 中提取属性组（如 { 颜色: ['红','蓝'], 尺寸: ['S','M'] }）
const skuAttrs = computed(() => {
  const out = {};
  for (const v of product.value?.variants || []) {
    for (const [k, val] of Object.entries(v.attributes || {})) {
      if (!out[k]) out[k] = new Set();
      out[k].add(val);
    }
  }
  const result = {};
  for (const k of Object.keys(out)) result[k] = Array.from(out[k]);
  return result;
});

const selectedSkuText = computed(() => {
  const parts = Object.entries(selectedAttrs).filter(([, v]) => v).map(([, v]) => v);
  if (parts.length) return parts.join(' / ') + ` × ${qty.value}`;
  if (product.value?.variants?.length) return `请选择规格`;
  return `数量 × ${qty.value}`;
});

async function addCart() {
  await cartApi.add({ product_id: product.value.id, quantity: qty.value });
  showSuccessToast('已加入购物车');
  showSku.value = false;
}
async function buyNow() {
  const item = await cartApi.add({ product_id: product.value.id, quantity: qty.value });
  router.push({ path: '/checkout', query: { ids: item.id } });
}
async function toggleFavorite() {
  if (isFavorite.value) await favoriteApi.remove('product', product.value.id);
  else await favoriteApi.add('product', product.value.id);
  isFavorite.value = !isFavorite.value;
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.loading-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #fff; }
.detail-skeleton { min-height: 100vh; background: #fff; }
.retry-btn {
  margin-top: 14px;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 8px 28px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

/* 顶部图 */
.hero-wrap { position: relative; }
.hero-swipe { width: 100%; aspect-ratio: 1; }
.hero-img { width: 100vw; height: 100vw; object-fit: cover; display: block; background: #f5f5f5; }
.hero-placeholder {
  display: flex; align-items: center; justify-content: center;
  font-size: 80px;
  background: linear-gradient(135deg, #ffe7e7, #fff5f5);
}
.hero-nav {
  position: absolute;
  top: calc(env(safe-area-inset-top, 0px) + 10px);
  left: 0;
  right: 0;
  padding: 0 12px;
  display: flex;
  justify-content: space-between;
  z-index: 2;
}
.hn-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
}

/* 价格区 */
.price-card {
  background: linear-gradient(180deg, #fff5f5 0%, #fff 80%);
  padding: 14px 14px 12px;
  border-bottom: 8px solid var(--color-bg);
}
.price-row { display: flex; align-items: baseline; gap: 10px; }
.price-now { color: var(--color-primary); font-weight: 700; font-size: 14px; }
.price-now .price-now-num { font-size: 28px; font-weight: 800; margin-left: 2px; }
.price-origin { color: var(--color-text-secondary); text-decoration: line-through; font-size: 13px; }
.promo-badge {
  background: linear-gradient(135deg, #ff4d4f, #ff7a45);
  color: #fff;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px 4px 4px 0;
  font-weight: 600;
}
.meta-row { display: flex; gap: 14px; margin-top: 8px; color: var(--color-text-secondary); font-size: 12px; }
.name { font-size: 16px; font-weight: 700; margin: 10px 0 6px; line-height: 1.4; }
.spec { color: var(--color-text-secondary); font-size: 12px; }
.tag-line { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.tag-item {
  background: var(--color-primary-light);
  color: var(--color-primary);
  border: 1px solid #ffd6d7;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
}

/* 选项 cell */
.action-cell {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 14px;
  background: #fff;
  border-bottom: 1px solid var(--color-divider);
  cursor: pointer;
}
.action-cell:last-of-type { border-bottom: 8px solid var(--color-bg); }
.ac-label { color: var(--color-text-secondary); font-size: 13px; width: 40px; flex-shrink: 0; }
.ac-value { flex: 1; color: var(--color-text-primary); font-size: 13px; display: flex; align-items: center; gap: 6px; }
.shop-icon { font-size: 16px; }

/* Tabs */
.tabs-wrap { background: #fff; }
.section { padding: 14px; min-height: 200px; }
.section :deep(img) { max-width: 100%; height: auto; }
.empty-tab {
  padding: 60px 0;
  text-align: center;
  color: var(--color-text-secondary);
}
.empty-tab .empty-icon { font-size: 40px; margin-bottom: 8px; }

/* 评价列表 */
.reviews-section { padding: 4px 0 14px; }
.rv-card { padding: 14px; border-bottom: 8px solid var(--color-bg); }
.rv-card:last-child { border-bottom: 0; }
.rv-head { display: flex; align-items: center; gap: 10px; }
.rv-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; background: #f0f0f0; flex-shrink: 0; }
.rv-user { flex: 1; min-width: 0; }
.rv-name { font-size: 13px; color: var(--color-text-primary); font-weight: 600; margin-bottom: 2px; }
.rv-time { font-size: 11px; color: var(--color-text-placeholder); flex-shrink: 0; }
.rv-content { margin: 10px 0 0; font-size: 14px; color: var(--color-text-regular); line-height: 1.6; }
.rv-imgs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.rv-img { width: 76px; height: 76px; border-radius: 6px; object-fit: cover; background: #f5f5f5; cursor: pointer; }
.rv-spec { margin-top: 8px; font-size: 12px; color: var(--color-text-secondary); }
.rv-more { text-align: center; padding: 16px 0 4px; }
.rv-end { font-size: 12px; color: var(--color-text-placeholder); }
.rv-more-btn {
  background: var(--color-bg);
  color: var(--color-text-regular);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 7px 22px;
  font-size: 13px;
  cursor: pointer;
}

/* 推荐 grid */
.recommend-section { padding: 12px; background: var(--color-bg); min-height: 200px; }
.recommend-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

.bottom-tip { text-align: center; font-size: 12px; color: var(--color-text-placeholder); padding: 18px 0 8px; background: #fff; }

/* 底部 sticky */
.bottom-bar {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  background: #fff;
  display: flex;
  align-items: center;
  padding: 8px 10px calc(env(safe-area-inset-bottom, 0px) + 8px);
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
  z-index: 100;
  gap: 6px;
}
.bb-icon {
  flex: 0 0 44px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 10px;
  color: var(--color-text-secondary);
  cursor: pointer;
}
.bb-icon span.active { color: var(--color-primary); }

.bb-btn {
  flex: 1;
  height: 40px;
  border-radius: 999px;
  border: none;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
}
.btn-cart { background: linear-gradient(135deg, #ffb800, #ff7a45); box-shadow: 0 3px 8px rgba(255, 122, 69, 0.32); }
.btn-buy { background: linear-gradient(135deg, #ff4d4f, #ff2d2f); box-shadow: 0 3px 8px rgba(255, 77, 79, 0.4); }

/* SKU sheet */
.sku-sheet { padding: 14px; }
.sku-head { display: flex; gap: 12px; align-items: flex-start; padding-bottom: 12px; border-bottom: 1px solid var(--color-divider); position: relative; }
.sku-img { width: 80px; height: 80px; border-radius: 10px; object-fit: cover; margin-top: -28px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); background: #fff; }
.sku-info { flex: 1; }
.sku-price { color: var(--color-primary); font-size: 20px; font-weight: 800; }
.sku-stock { color: var(--color-text-secondary); font-size: 12px; margin-top: 4px; }
.sku-selected { color: var(--color-text-regular); font-size: 12px; margin-top: 4px; }
.sku-close { position: absolute; right: 0; top: 0; cursor: pointer; color: var(--color-text-secondary); }
.sku-body { padding: 14px 0; max-height: 50vh; overflow-y: auto; }
.sku-group { padding: 10px 0; }
.sku-group-label { font-size: 13px; color: var(--color-text-primary); font-weight: 600; margin-bottom: 8px; }
.sku-options { display: flex; flex-wrap: wrap; gap: 8px; }
.sku-opt {
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid var(--color-border);
  background: var(--color-bg);
  font-size: 13px;
  color: var(--color-text-regular);
  cursor: pointer;
}
.sku-opt.on {
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-color: var(--color-primary);
  font-weight: 600;
}
.sku-foot { display: flex; gap: 10px; padding-top: 12px; padding-bottom: env(safe-area-inset-bottom, 0px); }
.sku-foot .btn-cart, .sku-foot .btn-buy { flex: 1; height: 42px; border-radius: 999px; border: none; color: #fff; font-size: 15px; font-weight: 700; cursor: pointer; }
</style>
