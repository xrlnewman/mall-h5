<template>
  <div class="page">
    <van-nav-bar title="会员中心" left-arrow @click-left="$router.back()" class="nav" />

    <Skeleton v-if="loading" variant="product-detail" />
    <template v-else>
      <!-- 等级 banner -->
      <div class="level-banner">
        <div class="lb-bg">
          <span class="lb-c lb-c1"></span>
          <span class="lb-c lb-c2"></span>
        </div>
        <div class="lb-inner">
          <div class="lb-top">
            <div class="lb-info">
              <van-image
                v-if="me.user?.level?.icon"
                :src="me.user.level.icon"
                width="44"
                height="44"
                round
                class="lb-avatar"
              />
              <div v-else class="lb-crown">
                <van-icon name="medal" size="28" color="#fff" />
              </div>
              <div>
                <div class="lb-name">{{ me.user?.level?.name || '普通会员' }}</div>
                <div class="lb-growth">成长值 {{ me.user?.growth || 0 }}</div>
              </div>
            </div>
            <button class="lb-detail-btn">权益详情</button>
          </div>

          <div v-if="me.next" class="lb-progress">
            <van-progress
              :percentage="Math.min(100, Math.round((me.user.growth / me.next.growth_required) * 100))"
              :show-pivot="false"
              color="linear-gradient(90deg,#ffd700,#fff)"
              track-color="rgba(255,255,255,0.25)"
              stroke-width="8"
            />
            <div class="lb-progress-text">
              距离 <b>{{ me.next.name }}</b> 还差 <b>{{ me.next.growth_required - me.user.growth }}</b> 成长值
            </div>
          </div>
        </div>
      </div>

      <!-- 数据卡 -->
      <div class="stats-card">
        <div class="stat" @click="$router.push('/points-mall')">
          <div class="stat-num">{{ me.user?.points || 0 }}</div>
          <div class="stat-label">我的积分</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat" @click="$router.push('/coupons')">
          <div class="stat-num">{{ me.user?.coupon_count || 0 }}</div>
          <div class="stat-label">优惠券</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat" @click="$router.push('/orders')">
          <div class="stat-num">{{ me.user?.order_count || 0 }}</div>
          <div class="stat-label">订单数</div>
        </div>
      </div>

      <!-- 我的权益 -->
      <div class="card">
        <div class="section-bar">我的权益</div>
        <div class="perks">
          <div v-if="me.user?.level?.discount && +me.user.level.discount < 1" class="perk">
            <div class="perk-icon"><van-icon name="discount" /></div>
            <div class="perk-text">
              <div class="perk-name">会员折扣</div>
              <div class="perk-sub">下单享 {{ (me.user.level.discount * 10).toFixed(1) }}折</div>
            </div>
          </div>
          <div v-if="me.user?.level?.free_shipping" class="perk">
            <div class="perk-icon"><van-icon name="logistics" /></div>
            <div class="perk-text">
              <div class="perk-name">免邮特权</div>
              <div class="perk-sub">全场包邮配送</div>
            </div>
          </div>
          <div v-for="p in me.user?.level?.perks || []" :key="p" class="perk">
            <div class="perk-icon"><van-icon name="diamond-o" /></div>
            <div class="perk-text">
              <div class="perk-name">{{ p }}</div>
              <div class="perk-sub">专属会员权益</div>
            </div>
          </div>
          <div v-if="!hasPerks" class="empty-perk">
            <van-icon name="info-o" />
            升级后解锁更多专属权益
          </div>
        </div>
      </div>

      <!-- 等级列表 -->
      <div class="card">
        <div class="section-bar">所有等级</div>
        <div
          v-for="l in allLevels"
          :key="l.id"
          class="level-row"
          :class="{ current: l.id === me.user?.level_id }"
        >
          <div class="lvr-medal">
            <van-icon name="medal" />
          </div>
          <div class="lvr-info">
            <div class="lvr-name">
              {{ l.name }}
              <van-tag v-if="l.id === me.user?.level_id" type="danger" round size="mini">当前</van-tag>
            </div>
            <div class="lvr-growth">需 {{ l.growth_required }} 成长值</div>
          </div>
          <div class="lvr-discount">
            {{ l.discount < 1 ? (l.discount * 10).toFixed(1) + '折' : '原价' }}
          </div>
        </div>
      </div>

      <!-- 如何赚成长值 -->
      <div class="card">
        <div class="section-bar">如何赚成长值</div>
        <div class="rule-row">
          <div class="rule-icon orange"><van-icon name="balance-pay" /></div>
          <div class="rule-text">完成订单</div>
          <div class="rule-val">¥1 = 1 成长值</div>
        </div>
        <div class="rule-row">
          <div class="rule-icon red"><van-icon name="comment-o" /></div>
          <div class="rule-text">评价晒单</div>
          <div class="rule-val">+10 / 条</div>
        </div>
        <div class="rule-row">
          <div class="rule-icon purple"><van-icon name="friends-o" /></div>
          <div class="rule-text">邀请好友首单</div>
          <div class="rule-val">+50</div>
        </div>
        <div class="rule-row">
          <div class="rule-icon green"><van-icon name="user-o" /></div>
          <div class="rule-text">完善资料</div>
          <div class="rule-val">+20</div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  NavBar as VanNavBar, Icon as VanIcon, Image as VanImage,
  Progress as VanProgress, Tag as VanTag,
} from 'vant'
import { member } from '@/api/v2'
import Skeleton from '@/components/Skeleton.vue'

const me = ref({})
const allLevels = ref([])
const loading = ref(true)

const hasPerks = computed(() => {
  const lv = me.value.user?.level
  if (!lv) return false
  return (lv.discount && +lv.discount < 1) || lv.free_shipping || (lv.perks?.length > 0)
})

onMounted(async () => {
  try {
    const [a, b] = await Promise.all([member.me(), member.levels()])
    me.value = a.data || {}
    allLevels.value = b.data || []
  } finally { loading.value = false }
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }

/* 等级 banner */
.level-banner {
  position: relative;
  margin: 12px;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, #b8860b 0%, #ffb800 50%, #ff9d24 100%);
  color: #fff;
  box-shadow: 0 8px 22px rgba(255, 184, 0, 0.3);
}
.lb-bg { position: absolute; inset: 0; pointer-events: none; }
.lb-c { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.13); }
.lb-c1 { width: 180px; height: 180px; top: -100px; right: -60px; }
.lb-c2 { width: 110px; height: 110px; bottom: -60px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.lb-inner { position: relative; z-index: 1; padding: 18px; }
.lb-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.lb-info { display: flex; align-items: center; gap: 12px; }
.lb-avatar { border: 2px solid #fff; }
.lb-crown {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
}
.lb-name { font-size: 17px; font-weight: 800; }
.lb-growth { font-size: 12px; opacity: 0.92; margin-top: 2px; }
.lb-detail-btn {
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
}

.lb-progress { margin-top: 16px; }
.lb-progress-text {
  margin-top: 6px;
  font-size: 12px;
  opacity: 0.95;
}
.lb-progress-text b { font-weight: 700; }

/* stats */
.stats-card {
  background: #fff;
  margin: 0 12px;
  border-radius: 14px;
  padding: 16px 0;
  box-shadow: var(--shadow-card);
  display: flex;
  align-items: center;
}
.stat { flex: 1; text-align: center; cursor: pointer; }
.stat-num {
  font-size: 20px;
  font-weight: 800;
  color: var(--color-text-primary);
}
.stat-label {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}
.stat-divider { width: 1px; height: 24px; background: var(--color-divider); }

/* card */
.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 16px;
  box-shadow: var(--shadow-card);
}
.section-bar {
  font-size: 15px;
  font-weight: 700;
  padding-left: 10px;
  position: relative;
  margin-bottom: 12px;
}
.section-bar::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 14px;
  border-radius: 2px;
  background: var(--grad-red);
}

/* perks */
.perks { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.perk {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #fff5f5, #fff);
  border-radius: 10px;
  padding: 10px;
  border: 1px solid #ffe7e7;
}
.perk-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--grad-red);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.perk-text { flex: 1; min-width: 0; }
.perk-name { font-size: 13px; font-weight: 600; }
.perk-sub { font-size: 11px; color: var(--color-text-secondary); margin-top: 1px; }
.empty-perk {
  grid-column: 1 / -1;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 13px;
  padding: 14px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

/* level row */
.level-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.level-row:last-child { border-bottom: 0; }
.lvr-medal {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffe7d6, #ffd6d7);
  color: var(--color-orange);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}
.level-row.current .lvr-medal {
  background: var(--grad-gold);
  color: #fff;
  box-shadow: 0 3px 8px rgba(255, 184, 0, 0.35);
}
.lvr-info { flex: 1; min-width: 0; }
.lvr-name {
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}
.level-row.current .lvr-name { color: var(--color-primary); }
.lvr-growth { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
.lvr-discount {
  font-size: 13px;
  color: var(--color-primary);
  font-weight: 700;
}

/* rules */
.rule-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.rule-row:last-child { border-bottom: 0; }
.rule-icon {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  flex-shrink: 0;
}
.rule-icon.orange { background: linear-gradient(135deg, #ff9d24, #ffb800); }
.rule-icon.red { background: var(--grad-red); }
.rule-icon.purple { background: linear-gradient(135deg, #7367f0, #9b8aff); }
.rule-icon.green { background: linear-gradient(135deg, #52c41a, #2dd4a0); }
.rule-text { flex: 1; font-size: 14px; }
.rule-val { color: var(--color-orange); font-weight: 600; font-size: 13px; }
</style>
