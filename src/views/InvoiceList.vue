<template>
  <div class="page">
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-title">发票管理</span>
        <span style="width: 20px"></span>
      </div>
      <div class="hero-body">
        <div class="hero-num">{{ list.length }}</div>
        <div class="hero-lab">张发票记录</div>
      </div>
    </div>

    <div class="list-wrap">
      <van-empty v-if="!loading && !list.length" description="暂无发票，可在订单详情中申请开票" />

      <div v-for="iv in list" :key="iv.id" class="iv-card">
        <div class="iv-top">
          <span class="iv-title">{{ iv.title || '个人' }}</span>
          <span class="iv-status" :class="iv.status">{{ statusText(iv.status) }}</span>
        </div>
        <div class="iv-row"><span class="iv-k">类型</span><span>{{ iv.type === 'company' ? '企业' : '个人' }}</span></div>
        <div v-if="iv.tax_no" class="iv-row"><span class="iv-k">税号</span><span>{{ iv.tax_no }}</span></div>
        <div class="iv-row"><span class="iv-k">金额</span><span class="iv-amount">¥{{ Number(iv.amount || 0).toFixed(2) }}</span></div>
        <div class="iv-row"><span class="iv-k">单号</span><span>{{ iv.invoice_no || '-' }}</span></div>
        <div v-if="iv.status === 'rejected' && iv.reject_reason" class="iv-reject">驳回原因：{{ iv.reject_reason }}</div>
        <a v-if="iv.pdf_url" class="iv-pdf" :href="iv.pdf_url" target="_blank">查看 / 下载发票</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Icon as VanIcon, Empty as VanEmpty, showFailToast } from 'vant';
import request from '@/utils/request';

const list = ref([]);
const loading = ref(true);

function statusText(s) {
  return { pending: '开票中', issued: '已开具', rejected: '已驳回' }[s] || s || '-';
}

onMounted(async () => {
  try {
    const r = await request.get('/invoices');
    list.value = r?.data ?? r ?? [];
  } catch {
    showFailToast('加载失败');
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.page { min-height: 100vh; background: var(--color-bg); padding-bottom: 20px; }
.hero { position: relative; padding: calc(env(safe-area-inset-top, 0px) + 6px) 16px 50px; color: #fff; overflow: hidden; }
.hero-bg { position: absolute; inset: 0; background: linear-gradient(135deg, #8a8f99 0%, #6b7280 60%, #4b5563 100%); z-index: 0; }
.hero-nav, .hero-body { position: relative; z-index: 1; }
.hero-nav { display: flex; justify-content: space-between; align-items: center; height: 36px; }
.hero-title { font-size: 17px; font-weight: 700; }
.hero-body { text-align: center; margin-top: 12px; }
.hero-num { font-size: 34px; font-weight: 800; }
.hero-lab { font-size: 13px; opacity: 0.9; margin-top: 2px; }

.list-wrap { margin: -28px 12px 0; position: relative; z-index: 2; }
.iv-card { background: #fff; border-radius: 14px; padding: 14px 16px; box-shadow: var(--shadow-card); margin-bottom: 12px; }
.iv-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.iv-title { font-size: 15px; font-weight: 700; color: var(--color-text-primary); }
.iv-status { font-size: 12px; padding: 2px 10px; border-radius: 999px; background: #f0f2f5; color: var(--color-text-secondary); }
.iv-status.issued { background: #e8f7ee; color: #07c160; }
.iv-status.pending { background: #fff4e5; color: #ff9800; }
.iv-status.rejected { background: #fdecee; color: #ee0a24; }
.iv-row { display: flex; justify-content: space-between; font-size: 13px; color: var(--color-text-regular); padding: 3px 0; }
.iv-k { color: var(--color-text-secondary); }
.iv-amount { color: var(--color-primary); font-weight: 700; }
.iv-reject { font-size: 12px; color: #ee0a24; margin-top: 8px; background: #fdecee; padding: 6px 8px; border-radius: 6px; }
.iv-pdf { display: block; margin-top: 10px; text-align: center; font-size: 13px; color: var(--color-primary); font-weight: 600; }
</style>
