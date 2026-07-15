<template>
  <div class="page">
    <!-- 顶部导航 + sticky tab -->
    <div class="top-nav">
      <van-nav-bar
        :title="navTitle"
        left-arrow
        @click-left="$router.back()"
        :border="false"
      >
        <template #right>
          <van-icon name="search" size="18" @click="$router.push('/search')" />
        </template>
      </van-nav-bar>
      <div class="sort-bar">
        <div
          v-for="opt in sortOptions"
          :key="opt.value"
          class="sort-tab"
          :class="{ active: sort === opt.value }"
          @click="switchSort(opt.value)"
        >
          <span>{{ opt.text }}</span>
          <span v-if="opt.arrow" class="arrows" :class="opt.value">
            <i class="arr up" :class="{ on: sort === 'price_asc' && opt.value === 'price_asc' }"></i>
            <i class="arr down" :class="{ on: sort === 'price_desc' && opt.value === 'price_desc' }"></i>
          </span>
        </div>
        <div class="sort-tab filter" @click="showFilter = true">
          <van-icon name="filter-o" size="14" />
          <span>筛选</span>
        </div>
      </div>
    </div>

    <!-- 首屏骨架屏 -->
    <Skeleton v-if="firstLoading" variant="product-grid" :rows="6" />

    <!-- 列表 -->
    <van-pull-refresh v-else v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="— 已经到底了 —"
        :immediate-check="false"
        @load="onLoad"
      >
        <div v-if="list.length" class="grid">
          <ProductCard
            v-for="p in list"
            :key="p.id"
            :product="p"
            @click="$router.push(`/product/${p.id}`)"
          />
        </div>
        <div v-else-if="!loading && finished" class="empty-wrap">
          <div class="empty-icon">🛍️</div>
          <div>暂时没有相关商品</div>
          <van-button type="primary" round size="small" color="var(--color-primary)" @click="$router.push('/home')" style="margin-top:14px;">
            去首页逛逛
          </van-button>
        </div>
      </van-list>
    </van-pull-refresh>

    <!-- 筛选弹层 -->
    <van-popup v-model:show="showFilter" position="right" :style="{ width: '78%', height: '100%' }">
      <div class="filter-panel">
        <div class="fp-title">筛选</div>
        <div class="fp-section">
          <div class="fp-label">价格区间</div>
          <div class="fp-row">
            <input v-model.number="filter.minPrice" placeholder="最低价" type="number" class="fp-input" />
            <span class="fp-dash">-</span>
            <input v-model.number="filter.maxPrice" placeholder="最高价" type="number" class="fp-input" />
          </div>
        </div>
        <div class="fp-section">
          <div class="fp-label">仅看促销</div>
          <van-switch v-model="filter.onlyPromo" size="20px" />
        </div>
        <div class="fp-actions">
          <button class="fp-btn reset" @click="resetFilter">重置</button>
          <button class="fp-btn ok" @click="applyFilter">确定</button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  NavBar as VanNavBar, List as VanList, Icon as VanIcon,
  Popup as VanPopup, Switch as VanSwitch, Button as VanButton,
  PullRefresh as VanPullRefresh,
} from 'vant';
import ProductCard from '@/components/ProductCard.vue';
import Skeleton from '@/components/Skeleton.vue';
import { productApi } from '@/api';

const route = useRoute();
const list = ref([]);
const loading = ref(false);
const finished = ref(false);
const firstLoading = ref(true);
const refreshing = ref(false);
const page = ref(0);
const sort = ref('default');
const showFilter = ref(false);
const filter = ref({ minPrice: null, maxPrice: null, onlyPromo: false });

const sortOptions = [
  { text: '综合', value: 'default' },
  { text: '销量', value: 'sales' },
  { text: '价格', value: 'price_asc', arrow: true },
  { text: '最新', value: 'newest' },
];

const navTitle = computed(() => route.query.keyword || route.query.category_name || '商品列表');

function switchSort(value) {
  if (value === 'price_asc') {
    sort.value = sort.value === 'price_asc' ? 'price_desc' : 'price_asc';
  } else {
    sort.value = value;
  }
  reload();
}

function reload() {
  list.value = [];
  page.value = 0;
  finished.value = false;
  onLoad();
}

async function onLoad() {
  loading.value = true;
  page.value++;
  const params = {
    page: page.value,
    per_page: 10,
    sort: sort.value,
    ...route.query,
    min_price: filter.value.minPrice || undefined,
    max_price: filter.value.maxPrice || undefined,
    only_promo: filter.value.onlyPromo ? 1 : undefined,
  };
  try {
    const res = await productApi.list(params);
    list.value.push(...(res.data || []));
    if (!res.data?.length || res.current_page >= res.last_page) finished.value = true;
  } catch {
    finished.value = true;
  } finally {
    loading.value = false;
    firstLoading.value = false;
  }
}

async function onRefresh() {
  list.value = [];
  page.value = 0;
  finished.value = false;
  await onLoad();
  refreshing.value = false;
}

function applyFilter() { showFilter.value = false; reload(); }
function resetFilter() {
  filter.value = { minPrice: null, maxPrice: null, onlyPromo: false };
  showFilter.value = false;
  reload();
}

// 初次加载
reload();
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.top-nav {
  position: sticky;
  top: 0;
  z-index: 9;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.sort-bar {
  display: flex;
  align-items: center;
  background: #fff;
  border-top: 1px solid var(--color-divider);
}
.sort-tab {
  flex: 1;
  text-align: center;
  padding: 11px 0;
  font-size: 13px;
  color: var(--color-text-regular);
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
}
.sort-tab.active { color: var(--color-primary); font-weight: 600; }
.sort-tab.active::after {
  content: '';
  position: absolute;
  bottom: 6px;
  left: 50%;
  transform: translateX(-50%);
  width: 18px;
  height: 2px;
  border-radius: 2px;
  background: var(--color-primary);
}
.sort-tab.filter {
  border-left: 1px solid var(--color-divider);
  flex: 0 0 64px;
}
.sort-tab.filter::after { display: none; }

.arrows { display: inline-flex; flex-direction: column; line-height: 0.8; }
.arr {
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  margin: 1px 0;
}
.arr.up { border-bottom: 5px solid #c8c9cc; }
.arr.down { border-top: 5px solid #c8c9cc; }
.arr.up.on { border-bottom-color: var(--color-primary); }
.arr.down.on { border-top-color: var(--color-primary); }

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 10px;
}

.empty-wrap { padding-top: 80px; }

/* 筛选面板 */
.filter-panel { padding: 20px 18px; display: flex; flex-direction: column; height: 100%; }
.fp-title { font-size: 18px; font-weight: 700; margin-bottom: 18px; }
.fp-section { padding: 14px 0; border-bottom: 1px solid var(--color-divider); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; }
.fp-label { font-size: 14px; color: var(--color-text-primary); font-weight: 600; }
.fp-row { display: flex; align-items: center; gap: 8px; margin-top: 10px; width: 100%; }
.fp-input {
  flex: 1;
  border: 1px solid var(--color-border);
  background: var(--color-bg);
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 13px;
  outline: none;
}
.fp-input:focus { border-color: var(--color-primary); }
.fp-dash { color: var(--color-text-secondary); }
.fp-actions { margin-top: auto; display: flex; gap: 10px; padding-bottom: env(safe-area-inset-bottom, 0px); }
.fp-btn {
  flex: 1;
  padding: 11px 0;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  border: none;
  cursor: pointer;
}
.fp-btn.reset { background: var(--color-bg); color: var(--color-text-regular); }
.fp-btn.ok { background: linear-gradient(135deg, #ff4d4f, #ff7a45); color: #fff; box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3); }
</style>
