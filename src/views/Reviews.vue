<template>
  <div class="page">
    <van-nav-bar title="我的评价" left-arrow @click-left="$router.back()" class="nav" />

    <van-tabs
      v-model:active="tab"
      @change="load"
      sticky
      class="rv-tabs"
      line-width="20"
      line-height="3"
    >
      <van-tab title="待评价" name="pending" />
      <van-tab title="已评价" name="mine" />
    </van-tabs>

    <div class="list">
      <van-empty v-if="!list.length" :description="tab === 'pending' ? '暂无待评价订单' : '还没有评价过商品'" image-size="100" />

      <div v-for="r in list" :key="r.id" class="rv-card">
        <div class="rv-item">
          <van-image
            :src="r.product_image || r.product?.image"
            fit="cover"
            class="rv-img"
          />
          <div class="rv-info">
            <div class="rv-name">{{ r.product_name || r.product?.name }}</div>
            <div class="rv-price">¥{{ r.amount || r.product?.sales_price }}</div>
          </div>
        </div>

        <div v-if="tab === 'pending'" class="rv-pending-action">
          <div class="rv-tip">
            <van-icon name="comment-o" />
            发表评价可获得 <b>+10 积分</b>
          </div>
          <button class="btn-review" @click="goReview(r)">
            立即评价
          </button>
        </div>

        <div v-else class="rv-mine">
          <div class="rv-rate-row">
            <van-rate v-model="r.rating" readonly color="#ff9d24" />
            <span class="rv-time">{{ formatTime(r.created_at) }}</span>
          </div>
          <p class="rv-content">{{ r.content || '此用户未填写评价' }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  NavBar as VanNavBar, Tabs as VanTabs, Tab as VanTab,
  Image as VanImage, Icon as VanIcon, Rate as VanRate, Empty as VanEmpty,
} from 'vant';
import { reviewApi } from '@/api';

const router = useRouter();
const tab = ref('pending');
const list = ref([]);

async function load() {
  const r = tab.value === 'pending'
    ? await reviewApi.pending()
    : await reviewApi.mine();
  list.value = r.data || r || [];
}

function formatTime(t) {
  if (!t) return '';
  const d = new Date(t);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

onMounted(load);

function goReview(r) {
  // router.push({ path: '/review/create', query: { item_id: r.id } });
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }
.rv-tabs { background: #fff; }

.list { padding: 12px; display: flex; flex-direction: column; gap: 10px; }

.rv-card {
  background: #fff;
  border-radius: 14px;
  padding: 14px;
  box-shadow: var(--shadow-card);
}
.rv-item {
  display: flex;
  align-items: center;
  gap: 12px;
}
.rv-img {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  background: #f5f5f5;
  flex-shrink: 0;
}
.rv-img :deep(img) { object-fit: cover; }
.rv-info { flex: 1; min-width: 0; }
.rv-name {
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.rv-price {
  color: var(--color-primary);
  font-size: 15px;
  font-weight: 700;
}

/* pending */
.rv-pending-action {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #f2f2f2;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.rv-tip {
  font-size: 12px;
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.rv-tip b { color: var(--color-orange); }
.btn-review {
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 7px 16px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.25);
  cursor: pointer;
}

/* mine */
.rv-mine {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #f2f2f2;
}
.rv-rate-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.rv-time {
  font-size: 12px;
  color: var(--color-text-secondary);
}
.rv-content {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--color-text-regular);
  line-height: 1.6;
  background: var(--color-bg);
  border-radius: 8px;
  padding: 10px 12px;
}
</style>
