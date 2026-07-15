<template>
  <div class="page">
    <!-- 顶部搜索栏 -->
    <div class="search-top">
      <div class="search-box">
        <van-icon name="search" class="sb-icon" />
        <input
          v-model="kw"
          class="sb-input"
          placeholder="搜索商品"
          enterkeyhint="search"
          autofocus
          @keyup.enter="doSearch"
        />
        <van-icon
          v-if="kw"
          name="clear"
          class="sb-clear"
          @click="onClear"
        />
      </div>
      <button class="cancel-btn" @click="$router.back()">取消</button>
    </div>

    <template v-if="!result">
      <!-- 历史搜索 -->
      <div v-if="history.length" class="section">
        <div class="sec-head">
          <div class="sh-left">
            <div class="sh-icon"><van-icon name="underway-o" /></div>
            <span class="sh-title">历史搜索</span>
          </div>
          <van-icon name="delete-o" class="sh-clear" @click="clearHistory" />
        </div>
        <div class="tag-wrap">
          <span
            v-for="h in history"
            :key="h"
            class="tag tag-hist"
            @click="kw = h; doSearch()"
          >{{ h }}</span>
        </div>
      </div>

      <!-- 热门搜索 -->
      <div v-if="hot.length" class="section">
        <div class="sec-head">
          <div class="sh-left">
            <div class="sh-icon hot"><van-icon name="fire-o" /></div>
            <span class="sh-title">热门搜索</span>
          </div>
        </div>
        <div class="tag-wrap">
          <span
            v-for="(h, i) in hot"
            :key="h.keyword"
            class="tag tag-hot"
            :class="{ top3: i < 3 }"
            @click="kw = h.keyword; doSearch()"
          >
            <span v-if="i < 3" class="rank-num">{{ i + 1 }}</span>
            {{ h.keyword }}
          </span>
        </div>
      </div>

      <!-- 推荐分类 -->
      <div class="section">
        <div class="sec-head">
          <div class="sh-left">
            <div class="sh-icon purple"><van-icon name="apps-o" /></div>
            <span class="sh-title">猜你想找</span>
          </div>
        </div>
        <div class="tag-wrap">
          <span
            v-for="t in suggestions"
            :key="t"
            class="tag"
            @click="kw = t; doSearch()"
          >{{ t }}</span>
        </div>
      </div>
    </template>

    <div v-else>
      <div class="result-bar">
        <span class="rb-label">"{{ kw }}" 搜索结果</span>
        <span class="rb-count">共 {{ result.data?.length || 0 }} 件</span>
      </div>
      <van-empty
        v-if="!result.data?.length"
        description="没有找到相关商品"
        image-size="100"
      />
      <div v-else class="grid">
        <ProductCard
          v-for="p in result.data"
          :key="p.id"
          :product="p"
          @click="$router.push(`/product/${p.id}`)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Icon as VanIcon, Empty as VanEmpty } from 'vant';
import ProductCard from '@/components/ProductCard.vue';
import { searchApi } from '@/api';
import { useUserStore } from '@/stores/user';

const user = useUserStore();
const kw = ref('');
const result = ref(null);
const history = ref([]);
const hot = ref([]);
const suggestions = ['手机', '连衣裙', '运动鞋', '零食', '化妆品', '童装', '家电']

onMounted(async () => {
  hot.value = (await searchApi.hot()) || [];
  if (user.token) history.value = (await searchApi.history()) || [];
});

async function doSearch() {
  if (!kw.value.trim()) return;
  result.value = await searchApi.search({ keyword: kw.value });
}
function onClear() {
  kw.value = '';
  result.value = null;
}
async function clearHistory() {
  await searchApi.clearHistory();
  history.value = [];
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}

/* search-top */
.search-top {
  position: sticky;
  top: 0;
  z-index: 10;
  background: #fff;
  padding: calc(env(safe-area-inset-top, 0px) + 8px) 12px 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);
}
.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  background: var(--color-bg);
  border-radius: 999px;
  padding: 0 14px;
  border: 1.5px solid transparent;
  transition: border-color 0.15s;
}
.search-box:focus-within {
  border-color: var(--color-primary);
  background: #fff;
}
.sb-icon { color: var(--color-text-secondary); }
.sb-input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: var(--color-text-primary);
  height: 100%;
}
.sb-clear { color: var(--color-text-placeholder); cursor: pointer; }
.cancel-btn {
  background: transparent;
  border: none;
  color: var(--color-text-regular);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

/* section */
.section {
  background: #fff;
  margin: 10px 12px;
  border-radius: 14px;
  padding: 14px;
  box-shadow: var(--shadow-card);
}
.sec-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.sh-left { display: flex; align-items: center; gap: 6px; }
.sh-icon {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--grad-red);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}
.sh-icon.hot { background: linear-gradient(135deg, #ff9d24, #ff5e62); }
.sh-icon.purple { background: linear-gradient(135deg, #7367f0, #9b8aff); }
.sh-title { font-size: 14px; font-weight: 700; }
.sh-clear { color: var(--color-text-secondary); cursor: pointer; padding: 4px; }

.tag-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
.tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: var(--color-bg);
  color: var(--color-text-regular);
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
}
.tag:active { transform: scale(0.95); }
.tag-hist { background: #f5f6f8; }
.tag-hot {
  background: var(--color-primary-light);
  color: var(--color-primary);
}
.tag-hot.top3 {
  background: var(--grad-red);
  color: #fff;
  font-weight: 600;
}
.rank-num {
  display: inline-block;
  background: rgba(255, 255, 255, 0.32);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* result */
.result-bar {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 14px 16px 6px;
}
.rb-label { font-size: 13px; font-weight: 600; }
.rb-count { font-size: 12px; color: var(--color-text-secondary); }
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 8px 12px;
}
</style>
