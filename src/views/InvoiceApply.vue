<template>
  <div class="page">
    <van-nav-bar title="申请发票" left-arrow @click-left="$router.back()" class="nav" />

    <!-- 提示 banner -->
    <div class="tip-banner">
      <div class="tb-icon">
        <van-icon name="info" />
      </div>
      <div class="tb-text">
        电子发票将在 <b>3 个工作日</b>内开具并发送到您的邮箱
      </div>
    </div>

    <!-- 抬头类型 -->
    <div class="card">
      <div class="section-bar">抬头类型</div>
      <div class="type-row">
        <div
          v-for="t in types"
          :key="t.val"
          class="type-item"
          :class="{ active: form.type === t.val }"
          @click="form.type = t.val"
        >
          <van-icon :name="t.icon" />
          <span>{{ t.label }}</span>
        </div>
      </div>
    </div>

    <!-- 发票信息 -->
    <div class="card form-card">
      <div class="section-bar">发票信息</div>
      <van-field
        v-model="form.title"
        label="发票抬头"
        placeholder="公司全称或个人姓名"
        required
      />
      <van-field
        v-if="form.type !== 'personal_normal'"
        v-model="form.tax_no"
        label="税号"
        placeholder="15-20 位纳税人识别号"
        required
      />
      <van-field
        v-model="form.email"
        label="接收邮箱"
        placeholder="电子发票将发到此邮箱"
        type="email"
      />
      <van-field
        v-model="form.content"
        label="发票内容"
        placeholder="商品明细 / 服务费"
      />

      <template v-if="form.type === 'company_vat'">
        <div class="vat-divider">增值税专票额外信息</div>
        <van-field v-model="form.bank_name" label="开户行" placeholder="选填" />
        <van-field v-model="form.bank_account" label="银行账号" placeholder="选填" />
        <van-field v-model="form.company_address" label="公司地址" placeholder="选填" />
        <van-field v-model="form.company_phone" label="公司电话" placeholder="选填" />
      </template>
    </div>

    <!-- 说明 -->
    <div class="card notes-card">
      <div class="note-line"><van-icon name="checked" /> 发票内容须与订单一致</div>
      <div class="note-line"><van-icon name="checked" /> 单位抬头需提供纳税人识别号</div>
      <div class="note-line"><van-icon name="checked" /> 开票后 90 天内可申请重开</div>
    </div>

    <!-- 底栏 -->
    <div class="sticky-bar safe-bottom">
      <button class="sb-btn" :disabled="submitting" @click="submit">
        <van-loading v-if="submitting" size="16" color="#fff" />
        <span v-else>提交申请</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import {
  NavBar as VanNavBar, Icon as VanIcon, Field as VanField, Loading as VanLoading,
  showToast,
} from 'vant'
import { useRoute, useRouter } from 'vue-router'
import { invoice } from '@/api/v2'

const route = useRoute()
const router = useRouter()
const orderId = +route.query.order_id || 0

const types = [
  { val: 'personal_normal', label: '个人普票', icon: 'user-o' },
  { val: 'company_normal', label: '单位普票', icon: 'shop-o' },
  { val: 'company_vat', label: '增值税专票', icon: 'records-o' },
]

const form = ref({
  type: 'personal_normal', title: '', tax_no: '', email: '', content: '商品明细',
  bank_name: '', bank_account: '', company_address: '', company_phone: '',
})
const submitting = ref(false)

async function submit() {
  if (!form.value.title) return showToast('请填发票抬头')
  if (form.value.type !== 'personal_normal' && !form.value.tax_no) return showToast('请填纳税人识别号')
  submitting.value = true
  try {
    await invoice.apply(orderId, form.value)
    showToast({ message: '申请已提交', onClose: () => router.back() })
  } catch (e) { showToast(e.message) }
  finally { submitting.value = false }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.nav { --van-nav-bar-background: #fff; }

/* tip-banner */
.tip-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 12px;
  padding: 12px 14px;
  background: linear-gradient(135deg, #fff5f5, #fff);
  border: 1px solid #ffd6d7;
  border-radius: 12px;
}
.tb-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--grad-red);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}
.tb-text {
  font-size: 12px;
  color: var(--color-text-regular);
  line-height: 1.5;
}
.tb-text b { color: var(--color-primary); }

/* card */
.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 16px;
  box-shadow: var(--shadow-card);
}
.section-bar {
  font-size: 14px;
  font-weight: 700;
  padding-left: 10px;
  position: relative;
  margin-bottom: 14px;
}
.section-bar::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 13px;
  border-radius: 2px;
  background: var(--grad-red);
}

/* type */
.type-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 10px;
}
.type-item {
  border: 1.5px solid #f0f0f0;
  border-radius: 10px;
  padding: 12px 6px;
  text-align: center;
  background: #fafafa;
  cursor: pointer;
  font-size: 12px;
  color: var(--color-text-regular);
  font-weight: 500;
  transition: all 0.15s;
}
.type-item :deep(.van-icon) {
  font-size: 22px;
  display: block;
  margin-bottom: 4px;
  color: var(--color-text-secondary);
}
.type-item.active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.12);
}
.type-item.active :deep(.van-icon) { color: var(--color-primary); }

/* form-card */
.form-card { padding: 6px 0; }
.form-card :deep(.van-field) { padding: 12px 16px; }
.form-card :deep(.van-cell::after) { left: 16px; right: 16px; }
.form-card :deep(.van-field__label) { font-size: 14px; color: var(--color-text-primary); }
.form-card :deep(.van-field__control) { font-size: 14px; }

.vat-divider {
  padding: 10px 16px 6px;
  font-size: 12px;
  color: var(--color-text-secondary);
  background: var(--color-bg);
  font-weight: 600;
}

/* notes */
.notes-card { padding: 14px 16px; }
.note-line {
  font-size: 12px;
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 0;
}
.note-line :deep(.van-icon) { color: var(--color-success); }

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
}
.sb-btn:disabled { opacity: 0.8; cursor: not-allowed; }
</style>
