<template>
  <div class="page">
    <!-- 顶部搜索栏 -->
    <div class="top-bar">
      <div class="search-box" @click="$router.push('/search')">
        <van-icon name="search" class="sb-icon" />
        <span class="sb-placeholder">搜索商品</span>
      </div>
    </div>

    <div class="layout">
      <!-- 左侧分类 -->
      <div class="sidebar">
        <div
          v-for="(c, i) in categories"
          :key="c.id"
          class="side-item"
          :class="{ active: active === i }"
          @click="active = i"
        >
          <span v-if="active === i" class="side-bar"></span>
          <span class="side-text">{{ c.name }}</span>
        </div>
      </div>

      <!-- 右侧内容 -->
      <div class="content">
        <template v-if="current">
          <!-- 推荐 banner -->
          <div class="rec-banner">
            <div class="rb-inner">
              <div class="rb-text">
                <div class="rb-title">{{ current.name }}</div>
                <div class="rb-sub">精选好物 优惠不断</div>
              </div>
              <van-icon name="fire" size="32" />
            </div>
          </div>

          <div class="section-title">全部分类</div>
          <div class="grid">
            <div
              v-for="sub in current.children"
              :key="sub.id"
              class="sub-card"
              @click="$router.push(`/products?category_id=${sub.id}`)"
            >
              <div class="sub-img">
                <van-image
                  :src="sub.image || 'https://picsum.photos/seed/cat' + sub.id + '/120/120'"
                  fit="cover"
                />
              </div>
              <span class="sub-name">{{ sub.name }}</span>
            </div>
          </div>

          <van-empty
            v-if="!current.children?.length"
            description="该分类下暂无子分类"
            image-size="80"
          />
        </template>
      </div>
    </div>

    <TabBar />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { Icon as VanIcon, Image as VanImage, Empty as VanEmpty } from 'vant';
import TabBar from '@/components/TabBar.vue';
import { productApi } from '@/api';

const categories = ref([]);
const active = ref(0);
const current = computed(() => categories.value[active.value]);

onMounted(async () => { categories.value = await productApi.categories(); });
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 50px;
  display: flex;
  flex-direction: column;
}

/* top bar */
.top-bar {
  padding: calc(env(safe-area-inset-top, 0px) + 8px) 12px 8px;
  background: #fff;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);
  position: sticky;
  top: 0;
  z-index: 10;
}
.search-box {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  background: var(--color-bg);
  border-radius: 999px;
  padding: 0 14px;
  cursor: pointer;
}
.sb-icon { color: var(--color-text-secondary); }
.sb-placeholder { color: var(--color-text-placeholder); font-size: 13px; }

/* layout */
.layout {
  display: flex;
  flex: 1;
  min-height: 0;
}

/* sidebar */
.sidebar {
  width: 92px;
  background: var(--color-bg);
  height: calc(100vh - 96px);
  overflow-y: auto;
  flex-shrink: 0;
}
.side-item {
  position: relative;
  padding: 14px 8px;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-regular);
  cursor: pointer;
  transition: background 0.15s;
}
.side-item.active {
  background: #fff;
  font-weight: 700;
  color: var(--color-primary);
}
.side-bar {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 16px;
  background: var(--grad-red);
  border-radius: 0 2px 2px 0;
}

/* content */
.content {
  flex: 1;
  background: #fff;
  overflow-y: auto;
  height: calc(100vh - 96px);
  padding: 12px;
}

.rec-banner {
  background: linear-gradient(135deg, #ff4d4f, #ff7a45);
  border-radius: 12px;
  padding: 14px 16px;
  color: #fff;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.25);
}
.rb-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.rb-title { font-size: 17px; font-weight: 800; }
.rb-sub { font-size: 12px; opacity: 0.92; margin-top: 2px; }

.section-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text-primary);
  padding: 14px 0 8px;
  padding-left: 10px;
  position: relative;
}
.section-title::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  margin-top: 3px;
  width: 3px; height: 12px;
  border-radius: 2px;
  background: var(--grad-red);
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px 8px;
  padding-top: 4px;
}
.sub-card {
  text-align: center;
  cursor: pointer;
  transition: transform 0.15s;
}
.sub-card:active { transform: scale(0.96); }
.sub-img {
  width: 56px;
  height: 56px;
  margin: 0 auto 6px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--color-bg);
}
.sub-img :deep(.van-image) { width: 100%; height: 100%; }
.sub-img :deep(img) { object-fit: cover; }
.sub-name {
  font-size: 12px;
  color: var(--color-text-regular);
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
