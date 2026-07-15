<template>
  <div class="page">
    <van-nav-bar title="收货地址" left-arrow @click-left="$router.back()" class="nav" />

    <div class="list">
      <van-empty v-if="!raw.length" description="暂无收货地址" image-size="100" />

      <div
        v-for="(a, i) in raw"
        :key="a.id"
        class="addr-card anim-fade-up"
        @click="$router.push(`/address/edit/${a.id}`)"
      >
        <div class="addr-decoration"></div>
        <div class="addr-top">
          <div class="addr-name">
            <van-icon name="user-o" />
            <span>{{ a.name }}</span>
            <span class="addr-phone">{{ maskPhone(a.phone) }}</span>
          </div>
          <van-tag v-if="a.is_default" type="danger" round size="medium">默认</van-tag>
        </div>
        <div class="addr-detail">
          <van-icon name="location-o" />
          <span>{{ a.province }}{{ a.city }}{{ a.district }}{{ a.detail }}</span>
        </div>
        <div class="addr-actions">
          <button class="ad-btn" @click.stop="$router.push(`/address/edit/${a.id}`)">
            <van-icon name="edit" /> 编辑
          </button>
          <button class="ad-btn delete" @click.stop="del(a)">
            <van-icon name="delete-o" /> 删除
          </button>
        </div>
      </div>
    </div>

    <!-- 底部添加 -->
    <div class="sticky-bar safe-bottom">
      <button class="add-btn" @click="$router.push('/address/edit')">
        <van-icon name="plus" /> 新增收货地址
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { NavBar as VanNavBar, Icon as VanIcon, Tag as VanTag, Empty as VanEmpty, showConfirmDialog, showToast } from 'vant';
import { addressApi } from '@/api';

const raw = ref([]);

async function load() {
  raw.value = await addressApi.list();
}

async function del(a) {
  try {
    await showConfirmDialog({ title: '提示', message: '确定删除该地址？' });
    await addressApi.remove(a.id);
    showToast('已删除');
    load();
  } catch { /* cancel */ }
}

function maskPhone(p) {
  if (!p) return '';
  const s = String(p);
  if (s.length < 7) return s;
  return s.slice(0, 3) + '****' + s.slice(-4);
}

onMounted(load);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.nav { --van-nav-bar-background: #fff; }

.list { padding: 12px; display: flex; flex-direction: column; gap: 12px; }

.addr-card {
  position: relative;
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  box-shadow: var(--shadow-card);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.15s;
}
.addr-card:active { transform: scale(0.99); }

.addr-decoration {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 4px;
  background: repeating-linear-gradient(
    -45deg,
    #ff4d4f 0, #ff4d4f 8px,
    #ff7a45 8px, #ff7a45 16px,
    #ffb800 16px, #ffb800 24px,
    #ff7a45 24px, #ff7a45 32px
  );
}

.addr-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.addr-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 700;
}
.addr-name :deep(.van-icon) {
  color: var(--color-primary);
  font-size: 18px;
}
.addr-phone {
  font-size: 13px;
  color: var(--color-text-regular);
  font-weight: 500;
  margin-left: 6px;
}

.addr-detail {
  margin-top: 8px;
  font-size: 13px;
  color: var(--color-text-regular);
  line-height: 1.55;
  display: flex;
  align-items: flex-start;
  gap: 4px;
}
.addr-detail :deep(.van-icon) {
  color: var(--color-orange);
  font-size: 14px;
  margin-top: 2px;
  flex-shrink: 0;
}

.addr-actions {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #f2f2f2;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.ad-btn {
  background: transparent;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.ad-btn.delete { color: var(--color-primary); border-color: #ffd6d7; }

/* sticky-bar */
.sticky-bar {
  display: flex;
  align-items: center;
  padding: 10px 16px;
}
.add-btn {
  flex: 1;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  height: 44px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
</style>
