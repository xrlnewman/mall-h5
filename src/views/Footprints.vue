<template>
  <div class="page">
    <van-nav-bar title="浏览足迹" left-arrow @click-left="$router.back()" class="nav">
      <template #right>
        <span class="clear-btn" @click="clear">
          <van-icon name="delete-o" /> 清空
        </span>
      </template>
    </van-nav-bar>

    <van-empty v-if="!list.length" description="还没有浏览过商品" image-size="100">
      <button class="empty-btn" @click="$router.push('/home')">去逛逛</button>
    </van-empty>

    <template v-else>
      <div v-for="group in groupedList" :key="group.label" class="group">
        <div class="group-head">
          <div class="gh-icon">
            <van-icon name="underway-o" />
          </div>
          <div class="gh-label">{{ group.label }}</div>
          <div class="gh-count">{{ group.items.length }} 件</div>
        </div>
        <div class="grid">
          <ProductCard
            v-for="f in group.items"
            :key="f.id"
            :product="f.product"
            @click="$router.push(`/product/${f.product_id}`)"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import {
  NavBar as VanNavBar, Icon as VanIcon,
  Empty as VanEmpty, showConfirmDialog,
} from 'vant';
import ProductCard from '@/components/ProductCard.vue';
import { favoriteApi } from '@/api';

const list = ref([]);

const groupedList = computed(() => {
  const today = new Date();
  const todayStr = ymd(today);
  const yest = new Date(today); yest.setDate(today.getDate() - 1);
  const yestStr = ymd(yest);
  const groups = new Map();
  list.value.forEach(f => {
    const d = new Date(f.created_at || f.updated_at || Date.now());
    const key = ymd(d);
    let label = key;
    if (key === todayStr) label = '今天';
    else if (key === yestStr) label = '昨天';
    else label = `${d.getMonth() + 1}月${d.getDate()}日`;
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(f);
  });
  return Array.from(groups.entries()).map(([label, items]) => ({ label, items }));
});

function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function load() {
  try {
    const res = await favoriteApi.footprints();
    list.value = res?.data ?? res ?? [];
  } catch {
    list.value = [];
  }
}
onMounted(load);

async function clear() {
  try {
    await showConfirmDialog({ title: '提示', message: '确定清空所有浏览足迹？' });
    await favoriteApi.clearFootprints();
    load();
  } catch { /* cancel */ }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }

.clear-btn {
  font-size: 13px;
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  gap: 2px;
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
  cursor: pointer;
}

.group {
  margin-top: 8px;
}
.group-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px 8px;
}
.gh-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--grad-red);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}
.gh-label {
  font-size: 14px;
  font-weight: 700;
  flex: 1;
}
.gh-count {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 0 12px;
}
</style>
