<template>
  <div class="page">
    <van-nav-bar
      :title="id ? '编辑地址' : '新增地址'"
      left-arrow
      @click-left="$router.back()"
      class="nav"
    />

    <van-form @submit="save">
      <!-- 联系人 -->
      <div class="card">
        <div class="section-bar">联系人信息</div>
        <van-field
          v-model="form.name"
          label="姓名"
          placeholder="请填写收货人姓名"
          required
          :rules="[{ required: true, message: '请填写姓名' }]"
        >
          <template #left-icon><van-icon name="user-o" class="field-icon" /></template>
        </van-field>
        <van-field
          v-model="form.phone"
          label="手机"
          type="tel"
          maxlength="11"
          placeholder="11 位手机号码"
          required
          :rules="[{ pattern: /^1\d{10}$/, message: '请填写正确的手机号' }]"
        >
          <template #left-icon><van-icon name="phone-o" class="field-icon" /></template>
        </van-field>
      </div>

      <!-- 地址 -->
      <div class="card">
        <div class="section-bar">收货地址</div>
        <van-field
          v-model="form.province"
          label="省"
          placeholder="如：广东省"
          required
        />
        <van-field
          v-model="form.city"
          label="市"
          placeholder="如：深圳市"
          required
        />
        <van-field
          v-model="form.district"
          label="区/县"
          placeholder="如：南山区"
          required
        />
        <van-field
          v-model="form.detail"
          label="详细地址"
          type="textarea"
          rows="2"
          autosize
          placeholder="街道、门牌号、楼层等"
          required
        />
      </div>

      <!-- 设为默认 -->
      <div class="card switch-card">
        <div class="sw-info">
          <div class="sw-icon"><van-icon name="star-o" /></div>
          <div class="sw-text">
            <div class="sw-title">设为默认地址</div>
            <div class="sw-sub">下单时优先使用此地址</div>
          </div>
        </div>
        <van-switch v-model="form.is_default" size="22" />
      </div>

      <!-- 底栏 -->
      <div class="sticky-bar safe-bottom">
        <button type="submit" class="sb-btn">
          <van-icon name="success" />
          {{ id ? '保存修改' : '保存地址' }}
        </button>
      </div>
    </van-form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  NavBar as VanNavBar, Form as VanForm, Field as VanField,
  Switch as VanSwitch, Icon as VanIcon, showSuccessToast,
} from 'vant';
import { addressApi } from '@/api';

const route = useRoute(), router = useRouter();
const id = route.params.id;
const form = ref({
  name: '', phone: '', province: '', city: '', district: '', detail: '', is_default: false,
});

onMounted(async () => {
  if (id) {
    const all = await addressApi.list();
    Object.assign(form.value, all.find(a => a.id == id) || {});
    form.value.is_default = !!form.value.is_default;
  }
});

async function save() {
  if (id) await addressApi.update(id, form.value);
  else await addressApi.create(form.value);
  showSuccessToast('已保存');
  router.back();
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.nav { --van-nav-bar-background: #fff; }

.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 6px 0;
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.card:first-of-type { margin-top: 16px; }

.section-bar {
  font-size: 14px;
  font-weight: 700;
  padding: 12px 16px 8px;
  position: relative;
  padding-left: 26px;
}
.section-bar::before {
  content: '';
  position: absolute;
  left: 16px; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 13px;
  border-radius: 2px;
  background: var(--grad-red);
}

.card :deep(.van-field) { padding: 12px 16px; }
.card :deep(.van-cell::after) { left: 16px; right: 16px; border-color: var(--color-divider); }
.card :deep(.van-field__label) {
  font-size: 14px;
  color: var(--color-text-primary);
  width: 75px;
}
.card :deep(.van-field__control) { font-size: 14px; }
.field-icon {
  color: var(--color-primary);
  margin-right: 4px;
}

/* switch */
.switch-card {
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.sw-info { display: flex; align-items: center; gap: 12px; }
.sw-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #fff5d6, #ffe0a3);
  color: #c89000;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}
.sw-title { font-size: 14px; font-weight: 600; }
.sw-sub { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }

/* sticky-bar */
.sticky-bar {
  display: flex;
  align-items: center;
  padding: 10px 16px;
}
.sb-btn {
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
