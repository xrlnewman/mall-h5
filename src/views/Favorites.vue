<template>
  <div class="page">
    <van-nav-bar title="我的收藏" left-arrow @click-left="$router.back()" class="nav" />

    <van-tabs
      v-model:active="tab"
      sticky
      class="fav-tabs"
      line-width="20"
      line-height="3"
    >
      <van-tab title="商品" name="products">
        <van-empty v-if="!productList.length" description="还没有收藏商品" image-size="100">
          <button class="empty-btn" @click="$router.push('/home')">去逛逛</button>
        </van-empty>
        <div v-else class="grid">
          <ProductCard
            v-for="f in productList"
            :key="f.id"
            :product="f.favoritable"
            @click="$router.push(`/product/${f.favoritable_id}`)"
          />
        </div>
      </van-tab>

      <van-tab title="店铺" name="shops">
        <van-empty v-if="!shopList.length" description="还没有收藏店铺" image-size="100" />
        <div v-else class="shop-list">
          <div
            v-for="f in shopList"
            :key="f.id"
            class="shop-card"
            @click="$router.push(`/shop/${f.favoritable_id}`)"
          >
            <van-image
              :src="f.favoritable.logo || 'https://picsum.photos/seed/shop' + f.id + '/80/80'"
              round
              width="48"
              height="48"
              class="shop-logo"
            />
            <div class="shop-info">
              <div class="shop-name">{{ f.favoritable.name }}</div>
              <div class="shop-meta">
                <van-icon name="like-o" />
                <span>已关注</span>
              </div>
            </div>
            <van-icon name="arrow" class="shop-arrow" />
          </div>
        </div>
      </van-tab>
    </van-tabs>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import {
  NavBar as VanNavBar, Tabs as VanTabs, Tab as VanTab,
  Image as VanImage, Icon as VanIcon, Empty as VanEmpty,
} from 'vant';
import ProductCard from '@/components/ProductCard.vue';
import { favoriteApi } from '@/api';

const tab = ref('products');
const productList = ref([]);
const shopList = ref([]);

async function load() {
  try {
    if (tab.value === 'products') {
      const res = await favoriteApi.products();
      productList.value = res?.data ?? res ?? [];
    } else {
      const res = await favoriteApi.shops();
      shopList.value = res?.data ?? res ?? [];
    }
  } catch {
    if (tab.value === 'products') productList.value = [];
    else shopList.value = [];
  }
}
onMounted(load);
watch(tab, load);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }
.fav-tabs { background: #fff; }

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 12px;
}

.empty-btn {
  margin-top: 14px;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 8px 24px;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 3px 10px rgba(255, 77, 79, 0.3);
  cursor: pointer;
}

/* shop */
.shop-list { padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.shop-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-radius: 12px;
  padding: 12px 14px;
  box-shadow: var(--shadow-card);
  cursor: pointer;
  transition: transform 0.15s;
}
.shop-card:active { transform: scale(0.99); }
.shop-logo { border: 2px solid #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08); flex-shrink: 0; }
.shop-info { flex: 1; min-width: 0; }
.shop-name {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.shop-meta {
  margin-top: 4px;
  font-size: 12px;
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  gap: 3px;
}
.shop-meta :deep(.van-icon) { color: var(--color-primary); }
.shop-arrow { color: #ccc; }
</style>
