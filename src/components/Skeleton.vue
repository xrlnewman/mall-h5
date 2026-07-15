<template>
  <!--
    通用骨架屏组件
    用法：
      <Skeleton variant="product-list" :rows="6" />
      <Skeleton variant="product-detail" />
      <Skeleton variant="order-list" :rows="4" />
      <Skeleton variant="text" :rows="3" />
  -->
  <div class="skeleton-wrap" :class="['v-' + variant]">
    <template v-if="variant === 'product-list'">
      <div v-for="i in rows" :key="i" class="sk-product-item">
        <div class="sk-block sk-img" />
        <div class="sk-meta">
          <div class="sk-block sk-line sk-w70" />
          <div class="sk-block sk-line sk-w40" />
          <div class="sk-block sk-line sk-w30" />
        </div>
      </div>
    </template>

    <template v-else-if="variant === 'product-grid'">
      <div class="sk-grid">
        <div v-for="i in rows" :key="i" class="sk-grid-item">
          <div class="sk-block sk-img-square" />
          <div class="sk-block sk-line sk-w90" />
          <div class="sk-block sk-line sk-w50" />
        </div>
      </div>
    </template>

    <template v-else-if="variant === 'product-detail'">
      <div class="sk-block sk-banner" />
      <div class="sk-pad">
        <div class="sk-block sk-line sk-w80 sk-h28" />
        <div class="sk-block sk-line sk-w40 sk-h20" />
        <div class="sk-block sk-line sk-w100" />
        <div class="sk-block sk-line sk-w90" />
        <div class="sk-block sk-line sk-w95" />
      </div>
    </template>

    <template v-else-if="variant === 'order-list'">
      <div v-for="i in rows" :key="i" class="sk-order-item">
        <div class="sk-flex sk-between">
          <div class="sk-block sk-line sk-w40" />
          <div class="sk-block sk-line sk-w20" />
        </div>
        <div class="sk-flex">
          <div class="sk-block sk-img-sm" />
          <div class="sk-meta">
            <div class="sk-block sk-line sk-w70" />
            <div class="sk-block sk-line sk-w40" />
          </div>
        </div>
        <div class="sk-block sk-line sk-w30" />
      </div>
    </template>

    <template v-else-if="variant === 'text'">
      <div v-for="i in rows" :key="i" class="sk-block sk-line" :class="i === rows ? 'sk-w60' : 'sk-w100'" />
    </template>

    <template v-else>
      <div class="sk-block sk-line sk-w100" />
    </template>
  </div>
</template>

<script setup>
defineProps({
  variant: { type: String, default: 'text' },
  rows: { type: Number, default: 3 },
})
</script>

<style scoped>
.skeleton-wrap { padding: 8px 0; }

.sk-block {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  border-radius: 4px;
  animation: shimmer 1.5s infinite;
}
[data-theme="dark"] .sk-block {
  background: linear-gradient(90deg, #2a2a2a 25%, #383838 50%, #2a2a2a 75%);
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.sk-line { height: 14px; margin: 8px 0; }
.sk-h20 { height: 20px; }
.sk-h28 { height: 28px; }
.sk-w20 { width: 20%; }
.sk-w30 { width: 30%; }
.sk-w40 { width: 40%; }
.sk-w50 { width: 50%; }
.sk-w60 { width: 60%; }
.sk-w70 { width: 70%; }
.sk-w80 { width: 80%; }
.sk-w90 { width: 90%; }
.sk-w95 { width: 95%; }
.sk-w100 { width: 100%; }

.sk-product-item {
  display: flex;
  padding: 12px;
  border-bottom: 1px solid #f5f5f5;
  gap: 12px;
}
.sk-img { width: 90px; height: 90px; flex-shrink: 0; border-radius: 6px; }
.sk-img-sm { width: 60px; height: 60px; border-radius: 4px; flex-shrink: 0; }
.sk-img-square { width: 100%; aspect-ratio: 1; border-radius: 6px; }
.sk-banner { width: 100%; aspect-ratio: 1; }
.sk-pad { padding: 14px 16px; }
.sk-meta { flex: 1; }

.sk-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 10px;
}
.sk-grid-item { background: #fff; border-radius: 6px; padding: 8px; }

.sk-order-item {
  background: #fff;
  border-radius: 8px;
  padding: 14px;
  margin: 10px;
}

.sk-flex { display: flex; gap: 10px; }
.sk-between { justify-content: space-between; }
</style>
