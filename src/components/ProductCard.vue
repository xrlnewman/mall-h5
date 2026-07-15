<template>
  <div class="prod-card" @click="$emit('click')">
    <div class="img-wrap">
      <img
        :src="product.image || product.images?.[0] || 'https://placehold.co/400x400?text=Mall'"
        :alt="product.name"
        loading="lazy"
      />
      <span v-if="hasPromotion" class="badge-promo">特价</span>
      <span v-if="product.is_new" class="badge-new">新</span>
    </div>
    <div class="info">
      <div class="name">{{ product.name }}</div>
      <div class="tag-row" v-if="product.tags?.length || product.brand">
        <span v-if="product.brand" class="tag-brand">{{ product.brand }}</span>
        <span v-for="t in (product.tags || []).slice(0, 2)" :key="t" class="tag-item">{{ t }}</span>
      </div>
      <div class="row">
        <span class="price-large">{{ Number(product.promotion_price || product.sales_price || 0).toFixed(2) }}</span>
        <span v-if="hasPromotion" class="price-origin">{{ Number(product.sales_price).toFixed(2) }}</span>
      </div>
      <div class="bottom">
        <span class="sales">已售 {{ product.sales_count || 0 }}</span>
        <span class="btn-add" @click.stop="$emit('add')">+</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
const props = defineProps(['product']);
defineEmits(['click', 'add']);
const hasPromotion = computed(() => {
  return !!props.product?.promotion_price
    && Number(props.product.promotion_price) > 0
    && Number(props.product.promotion_price) < Number(props.product.sales_price || 0);
});
</script>

<style scoped>
.prod-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  position: relative;
}
.prod-card:active { transform: scale(0.98); box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08); }
.img-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  background: linear-gradient(135deg, #f7f8fa, #eef0f3);
  overflow: hidden;
}
.img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.badge-promo {
  position: absolute;
  top: 8px;
  left: 8px;
  background: linear-gradient(135deg, #ff4d4f, #ff7a45);
  color: #fff;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px 10px 10px 2px;
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(255, 77, 79, 0.3);
}
.badge-new {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #ff7a45;
  color: #fff;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
}
.info { padding: 8px 10px 10px; }
.name {
  font-size: 13px;
  line-height: 1.35;
  height: 36px;
  color: #1f2329;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.tag-row {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  margin: 6px 0 4px;
}
.tag-brand,
.tag-item {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 3px;
  background: #fff5f5;
  color: #ff4d4f;
  border: 1px solid #ffd6d7;
  line-height: 1.4;
}
.tag-item { background: #f5f6f8; color: #8a8f99; border-color: #e8e9eb; }
.row { display: flex; align-items: baseline; margin-top: 6px; }
.price-large {
  font-size: 18px;
  font-weight: 800;
  color: #ff4d4f;
  line-height: 1;
}
.price-large::before { content: '¥'; font-size: 12px; font-weight: 600; margin-right: 1px; }
.price-origin {
  color: #999;
  text-decoration: line-through;
  font-size: 11px;
  margin-left: 6px;
}
.bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
}
.sales { color: #969799; font-size: 11px; }
.btn-add {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff4d4f, #ff7a45);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;
  box-shadow: 0 2px 6px rgba(255, 77, 79, 0.35);
}
</style>
