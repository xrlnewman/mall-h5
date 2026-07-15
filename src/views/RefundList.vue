<template>
  <div class="page">
    <van-nav-bar title="退款/售后" left-arrow @click-left="$router.back()" class="nav" />

    <van-empty v-if="!list.length" description="暂无退款记录" image-size="100" />

    <div v-else class="list">
      <div
        v-for="r in list"
        :key="r.id"
        class="refund-card"
        @click="$router.push(`/refunds/${r.id}`)"
      >
        <div class="rc-head">
          <span class="rc-no">退款单 <b>{{ r.refund_no }}</b></span>
          <van-tag :type="statusType(r.status)" round size="medium">
            {{ statusText(r.status) }}
          </van-tag>
        </div>
        <div class="rc-body">
          <div class="rc-icon">
            <van-icon name="after-sale" />
          </div>
          <div class="rc-info">
            <div class="rc-amt">
              退款金额 <span class="rc-num">¥{{ r.refund_amount }}</span>
            </div>
            <div class="rc-meta">
              {{ r.type === 'refund_only' ? '仅退款' : '退货退款' }} · {{ formatTime(r.created_at) }}
            </div>
          </div>
          <van-icon name="arrow" class="rc-arrow" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import {
  NavBar as VanNavBar, Icon as VanIcon, Tag as VanTag, Empty as VanEmpty,
} from 'vant';
import { refundApi } from '@/api';

const list = ref([]);

onMounted(async () => {
  list.value = (await refundApi.list()).data;
});

function statusText(s) {
  return {
    pending: '审核中', approved: '已通过', rejected: '已驳回',
    refunding: '退款中', completed: '已完成',
  }[s] || s;
}

function statusType(s) {
  return ({
    pending: 'warning', approved: 'primary', rejected: 'default',
    refunding: 'warning', completed: 'success',
  })[s] || 'default';
}

function formatTime(t) {
  if (!t) return '';
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }

.list { padding: 12px; display: flex; flex-direction: column; gap: 10px; }

.refund-card {
  background: #fff;
  border-radius: 14px;
  padding: 14px;
  box-shadow: var(--shadow-card);
  cursor: pointer;
  transition: transform 0.15s;
}
.refund-card:active { transform: scale(0.99); }

.rc-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 10px;
  border-bottom: 1px dashed #f2f2f2;
}
.rc-no {
  font-size: 12px;
  color: var(--color-text-secondary);
}
.rc-no b {
  color: var(--color-text-primary);
  font-family: ui-monospace, Menlo, monospace;
  font-weight: 600;
  margin-left: 4px;
}

.rc-body {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 10px;
}
.rc-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #fff5f5, #ffe7e7);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.rc-info { flex: 1; min-width: 0; }
.rc-amt { font-size: 13px; color: var(--color-text-regular); }
.rc-num {
  color: var(--color-primary);
  font-weight: 800;
  font-size: 17px;
  margin-left: 4px;
}
.rc-meta {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}
.rc-arrow { color: #ccc; }
</style>
