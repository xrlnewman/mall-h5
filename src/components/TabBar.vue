<template>
  <div class="tabbar-placeholder"></div>
  <van-tabbar v-model="active" route active-color="#ff4d4f" inactive-color="#8a8f99" safe-area-inset-bottom>
    <van-tabbar-item to="/home" icon="wap-home">首页</van-tabbar-item>
    <van-tabbar-item to="/category" icon="apps-o">分类</van-tabbar-item>
    <van-tabbar-item to="/cart" icon="shopping-cart-o" :badge="cartCount > 0 ? cartCount : ''">购物车</van-tabbar-item>
    <van-tabbar-item to="/profile" icon="user-o">我的</van-tabbar-item>
  </van-tabbar>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Tabbar as VanTabbar, TabbarItem as VanTabbarItem } from 'vant';
import { cartApi } from '@/api';
import { useUserStore } from '@/stores/user';

const active = ref(0);
const cartCount = ref(0);
const user = useUserStore();

onMounted(async () => {
  if (user.token) {
    try {
      const list = await cartApi.list();
      cartCount.value = list?.length || 0;
    } catch {}
  }
});
</script>

<style scoped>
.tabbar-placeholder { height: 50px; }
</style>
