<template>
  <div class="page">
    <van-nav-bar title="消息中心" left-arrow @click-left="$router.back()" class="nav">
      <template #right>
        <span class="mark-btn" @click="markAll">
          <van-icon name="success" /> 全部已读
        </span>
      </template>
    </van-nav-bar>

    <!-- 消息分类入口 -->
    <div class="quick-row">
      <div class="qr-item">
        <div class="qr-icon orange"><van-icon name="orders-o" /></div>
        <div class="qr-name">订单消息</div>
      </div>
      <div class="qr-item">
        <div class="qr-icon red"><van-icon name="gift-o" /></div>
        <div class="qr-name">优惠活动</div>
      </div>
      <div class="qr-item">
        <div class="qr-icon blue"><van-icon name="volume-o" /></div>
        <div class="qr-name">系统通知</div>
      </div>
      <div class="qr-item">
        <div class="qr-icon green"><van-icon name="chat-o" /></div>
        <div class="qr-name">客服消息</div>
      </div>
    </div>

    <!-- 消息列表 -->
    <van-empty v-if="!list.length" description="暂无消息" image-size="100" />

    <div v-else class="msg-list">
      <div
        v-for="m in list"
        :key="m.id"
        class="msg-card"
        :class="{ unread: !m.is_read }"
        @click="onClick(m)"
      >
        <div class="mc-icon" :class="iconClass(m.type)">
          <van-icon :name="iconOf(m.type)" />
          <span v-if="!m.is_read" class="mc-dot"></span>
        </div>
        <div class="mc-info">
          <div class="mc-head">
            <span class="mc-title">{{ m.title }}</span>
            <span class="mc-time">{{ time(m.created_at) }}</span>
          </div>
          <div class="mc-content">{{ m.content }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import {
  NavBar as VanNavBar, Icon as VanIcon, Empty as VanEmpty,
} from 'vant';
import { messageApi } from '@/api';

const list = ref([]);
async function load() {
  try {
    const res = await messageApi.list();
    list.value = res?.data ?? res ?? [];
  } catch {
    list.value = [];
  }
}
onMounted(load);

function iconOf(t) {
  return { system: 'volume-o', order: 'orders-o', promotion: 'gift-o', refund: 'warning-o' }[t] || 'chat-o';
}
function iconClass(t) {
  return { system: 'blue', order: 'orange', promotion: 'red', refund: 'purple' }[t] || 'red';
}
function time(t) {
  if (!t) return '';
  const d = new Date(t);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
async function onClick(m) {
  if (!m.is_read) await messageApi.markRead(m.id);
  load();
}
async function markAll() {
  await messageApi.markAllRead();
  load();
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }

.mark-btn {
  font-size: 13px;
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

/* quick row */
.quick-row {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 16px 8px;
  box-shadow: var(--shadow-card);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.qr-item {
  text-align: center;
  cursor: pointer;
}
.qr-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin: 0 auto 6px;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
}
.qr-icon.orange { background: linear-gradient(135deg, #ffb800, #ff9d24); }
.qr-icon.red { background: var(--grad-red); }
.qr-icon.blue { background: linear-gradient(135deg, #1989fa, #5cabff); }
.qr-icon.green { background: linear-gradient(135deg, #07c160, #2dd4a0); }
.qr-icon.purple { background: linear-gradient(135deg, #7367f0, #9b8aff); }
.qr-name { font-size: 12px; color: var(--color-text-regular); }

/* msg list */
.msg-list { padding: 0 12px; display: flex; flex-direction: column; gap: 10px; }

.msg-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  box-shadow: var(--shadow-card);
  display: flex;
  gap: 12px;
  cursor: pointer;
  transition: transform 0.15s;
}
.msg-card:active { transform: scale(0.99); }

.mc-icon {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.mc-icon.orange { background: linear-gradient(135deg, #ffb800, #ff9d24); }
.mc-icon.red { background: var(--grad-red); }
.mc-icon.blue { background: linear-gradient(135deg, #1989fa, #5cabff); }
.mc-icon.purple { background: linear-gradient(135deg, #7367f0, #9b8aff); }

.mc-dot {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-primary);
  border: 2px solid #fff;
}

.mc-info { flex: 1; min-width: 0; }
.mc-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.mc-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-primary);
}
.msg-card.unread .mc-title { color: var(--color-text-primary); font-weight: 700; }
.mc-time {
  font-size: 11px;
  color: var(--color-text-secondary);
  flex-shrink: 0;
  margin-left: 8px;
}
.mc-content {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  line-height: 1.4;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
</style>
