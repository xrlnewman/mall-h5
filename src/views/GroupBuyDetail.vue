<template>
  <div class="gb-page">
    <van-nav-bar
      :title="$t('promotion.groupBuy')"
      left-arrow
      @click-left="$router.back()"
      class="nav"
    />

    <Skeleton v-if="loading" variant="product-detail" />
    <template v-else-if="activity">
      <div class="banner-wrap">
        <van-image :src="activity.product.image" fit="cover" class="banner" />
      </div>

      <!-- 价格 banner -->
      <div class="price-block">
        <div class="pb-bg">
          <span class="pb-c pb-c1"></span>
          <span class="pb-c pb-c2"></span>
        </div>
        <div class="pb-inner">
          <div class="pb-row">
            <div class="pb-prices">
              <div class="pb-price">
                <span class="yen">¥</span>{{ activity.group_price }}
              </div>
              <div class="pb-tip">
                <span class="pb-origin" v-if="activity.product?.sales_price > 0">单买 ¥{{ Number(activity.product.sales_price).toFixed(2) }}</span>
              </div>
            </div>
            <div class="pb-right">
              <div class="pb-people">
                <van-icon name="friends-o" />
                <span class="pb-people-num">{{ activity.group_size }}</span>
                <span class="pb-people-lab">人成团</span>
              </div>
              <div class="pb-sold">已售 {{ activity.sold }} 件</div>
            </div>
          </div>
          <div class="pb-tags">
            <span class="pb-tag">
              <van-icon name="underway-o" /> {{ activity.valid_hours }}小时内成团
            </span>
            <span class="pb-tag">
              <van-icon name="shield-o" /> 不成团退款
            </span>
          </div>
        </div>
      </div>

      <!-- 商品名 -->
      <div class="card">
        <h3 class="prod-name">{{ activity.product.name }}</h3>
        <p class="prod-desc">{{ activity.product.description }}</p>
      </div>

      <!-- 正在拼团 -->
      <div class="card">
        <div class="section-head">
          <div class="sh-title-bar">正在拼团</div>
          <span class="sh-count">{{ teams.length }} 个团</span>
        </div>

        <div v-if="!teams.length" class="empty-team">
          <van-empty image="search" description="还没有人开团，快来开个新团吧" image-size="80" />
        </div>

        <div v-for="team in teams" :key="team.id" class="team-card">
          <div class="avatars">
            <van-image
              v-for="(m, i) in fillMembers(team)"
              :key="(m.id || 'p') + '-' + i"
              :src="m.placeholder ? '' : (m.avatar || defaultAvatar)"
              round
              class="avatar"
              :class="{ placeholder: m.placeholder }"
            >
              <template v-if="m.placeholder" #default>?</template>
            </van-image>
          </div>
          <div class="team-info">
            <div class="team-name">
              {{ team.leader?.nickname || '团长' }}
              <van-tag plain type="danger" size="mini">团长</van-tag>
            </div>
            <div class="team-tip">
              还差
              <b class="team-need">{{ team.need - team.joined }}</b>
              人 ·
              <van-count-down :time="getTeamRemain(team)" format="HH:mm:ss" class="team-cd" />
            </div>
          </div>
          <button class="btn-join" @click="join(team.id)">
            去参团
            <van-icon name="arrow" size="12" />
          </button>
        </div>
      </div>

      <van-action-bar class="bar safe-bottom">
        <van-action-bar-icon
          icon="cart-o"
          text="单独购买"
          @click="$router.push('/product/' + activity.product_id)"
        />
        <van-action-bar-icon icon="share-o" text="邀好友" @click="share" />
        <van-action-bar-button
          color="linear-gradient(135deg,#ff4d4f,#ff7a45)"
          :text="`¥${activity.group_price} 开新团`"
          @click="join(null)"
        />
      </van-action-bar>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NavBar as VanNavBar, Icon as VanIcon, Image as VanImage, Tag as VanTag,
  Empty as VanEmpty, CountDown as VanCountDown,
  ActionBar as VanActionBar, ActionBarButton as VanActionBarButton, ActionBarIcon as VanActionBarIcon,
  showToast, showDialog,
} from 'vant'
import { promotion } from '@/api/v2'
import Skeleton from '@/components/Skeleton.vue'

const route = useRoute()
const router = useRouter()
const id = +route.params.id
const activity = ref(null)
const teams = ref([])
const loading = ref(true)
const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNkZGQiLz48L3N2Zz4='

async function load() {
  try {
    const [a, b] = await Promise.all([
      promotion.groupBuyDetail(id),
      promotion.openTeams(id),
    ])
    activity.value = a.data
    teams.value = b.data?.data ?? b.data ?? []
  } catch (e) {
    showToast(e.message || '加载失败')
  } finally {
    loading.value = false
  }
}

function fillMembers(team) {
  const members = [...(team.members || [])]
  while (members.length < team.need) members.push({ placeholder: true })
  return members
}

function getTeamRemain(team) {
  return Math.max(0, new Date(team.expires_at).getTime() - Date.now())
}

async function join(teamId) {
  try {
    const r = await promotion.joinGroupBuy(id, teamId)
    const team = r.data?.team
    if (team?.status === 'success') {
      showDialog({ title: '🎉 拼团成功', message: '已经成团！立即查看订单' })
        .then(() => router.replace('/orders'))
    } else {
      showToast('已加入团，等待其他人加入')
      load()
    }
  } catch (e) {
    showToast(e.message || '参团失败')
  }
}

function share() {
  if (navigator.share) {
    navigator.share({
      title: activity.value.product.name,
      text: `仅 ¥${activity.value.group_price}，${activity.value.group_size} 人成团！`,
      url: location.href,
    })
  } else {
    navigator.clipboard.writeText(location.href).then(() => showToast('链接已复制，去发给好友吧'))
  }
}

onMounted(load)
</script>

<style scoped>
.gb-page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 70px;
}
.nav { --van-nav-bar-background: #fff; }

.banner-wrap { background: #fff; }
.banner {
  width: 100%;
  aspect-ratio: 1;
}

.price-block {
  position: relative;
  margin: -16px 12px 0;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, #ff6034 0%, #ff4d4f 50%, #d9363e 100%);
  color: #fff;
  box-shadow: 0 8px 22px rgba(255, 77, 79, 0.3);
}
.pb-bg { position: absolute; inset: 0; pointer-events: none; }
.pb-c { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.12); }
.pb-c1 { width: 180px; height: 180px; top: -90px; right: -60px; }
.pb-c2 { width: 110px; height: 110px; bottom: -50px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.pb-inner { position: relative; z-index: 1; padding: 18px; }
.pb-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.pb-price {
  font-size: 34px;
  font-weight: 800;
  line-height: 1.1;
}
.yen { font-size: 18px; margin-right: 2px; font-weight: 600; }
.pb-tip { margin-top: 4px; }
.pb-origin {
  font-size: 13px;
  text-decoration: line-through;
  opacity: 0.7;
}
.pb-right { text-align: right; }
.pb-people {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  background: rgba(0, 0, 0, 0.18);
  border-radius: 12px;
  padding: 6px 12px;
}
.pb-people-num { font-size: 22px; font-weight: 800; }
.pb-people-lab { font-size: 11px; opacity: 0.9; }
.pb-sold { font-size: 12px; opacity: 0.85; margin-top: 4px; }

.pb-tags { display: flex; gap: 8px; margin-top: 12px; }
.pb-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 11px;
}

/* card */
.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 16px;
  box-shadow: var(--shadow-card);
}
.prod-name {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 6px;
  line-height: 1.4;
}
.prod-desc {
  color: var(--color-text-secondary);
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.sh-title-bar {
  font-size: 15px;
  font-weight: 700;
  padding-left: 10px;
  position: relative;
}
.sh-title-bar::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 14px;
  border-radius: 2px;
  background: var(--grad-red);
}
.sh-count { font-size: 12px; color: var(--color-text-secondary); }

.empty-team { padding: 10px 0; }

/* team-card */
.team-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.team-card:last-child { border-bottom: 0; }
.avatars { display: flex; }
.avatars .avatar {
  width: 36px;
  height: 36px;
  margin-left: -8px;
  border: 2px solid #fff;
  background: #f3f3f3;
}
.avatars .avatar:first-child { margin-left: 0; }
.avatars .avatar.placeholder :deep(.van-image__error),
.avatars .avatar.placeholder {
  background: linear-gradient(135deg, #fff5f5, #ffe7e7);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
}

.team-info { flex: 1; min-width: 0; }
.team-name {
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}
.team-tip {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 2px;
}
.team-need { color: var(--color-primary); font-weight: 700; padding: 0 1px; }
.team-cd { color: var(--color-primary); font-weight: 600; font-size: 12px; display: inline; }

.btn-join {
  flex-shrink: 0;
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  box-shadow: 0 3px 10px rgba(255, 77, 79, 0.3);
  cursor: pointer;
}

.bar { box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06); }
</style>
