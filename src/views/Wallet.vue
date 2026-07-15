<template>
  <div class="page">
    <van-nav-bar title="我的钱包" left-arrow @click-left="$router.back()" class="nav" />

    <!-- 余额 banner -->
    <div class="balance-banner">
      <div class="bb-bg">
        <span class="bb-c bb-c1"></span>
        <span class="bb-c bb-c2"></span>
      </div>
      <div class="bb-inner">
        <div class="bb-label">
          <van-icon name="balance-o" />
          账户余额（元）
        </div>
        <div class="bb-amount">
          <span class="yen">¥</span>{{ summary?.balance?.toFixed(2) || '0.00' }}
        </div>
        <div class="bb-actions">
          <button class="bb-btn primary" @click="recharge">
            <van-icon name="plus" />
            充值
          </button>
          <button class="bb-btn" @click="$router.push('/orders')">
            <van-icon name="cash-on-deliver" />
            提现
          </button>
        </div>
      </div>
    </div>

    <!-- 资产卡 -->
    <div class="assets-card">
      <div class="asset" @click="$router.push('/member')">
        <div class="asset-icon orange">
          <van-icon name="medal-o" />
        </div>
        <div class="asset-info">
          <div class="asset-num">{{ summary?.points || 0 }}</div>
          <div class="asset-lab">我的积分</div>
        </div>
      </div>
      <div class="asset-divider"></div>
      <div class="asset" @click="$router.push('/member')">
        <div class="asset-icon purple">
          <van-icon name="diamond-o" />
        </div>
        <div class="asset-info">
          <div class="asset-num">{{ summary?.level || '-' }}</div>
          <div class="asset-lab">会员等级</div>
        </div>
      </div>
    </div>

    <!-- 明细 tabs -->
    <div class="card">
      <van-tabs
        v-model:active="tab"
        @change="load"
        line-width="20"
        line-height="3"
        class="logs-tabs"
      >
        <van-tab title="余额明细" name="balance" />
        <van-tab title="积分明细" name="point" />
      </van-tabs>

      <van-empty v-if="!logs.length" description="暂无记录" image-size="80" />
      <div v-else class="logs">
        <div v-for="log in logs" :key="log.id" class="log-row">
          <div class="lr-icon" :class="logIconClass(log)">
            <van-icon :name="logIcon(log)" />
          </div>
          <div class="lr-info">
            <div class="lr-title">{{ log.description }}</div>
            <div class="lr-time">{{ time(log.created_at) }}</div>
          </div>
          <div class="lr-amt" :class="(tab === 'balance' ? +log.amount : +log.points) >= 0 ? 'in' : 'out'">
            {{ (tab === 'balance' ? +log.amount : +log.points) >= 0 ? '+' : '' }}{{ tab === 'balance' ? (log.amount + ' 元') : (log.points + ' 分') }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import {
  NavBar as VanNavBar, Tabs as VanTabs, Tab as VanTab,
  Icon as VanIcon, Empty as VanEmpty, showDialog,
} from 'vant';
import { walletApi } from '@/api';
import { useRouter } from 'vue-router';

const router = useRouter();
const summary = ref(null);
const tab = ref('balance');
const logs = ref([]);

async function load() {
  summary.value = await walletApi.summary();
  const r = tab.value === 'balance'
    ? await walletApi.balanceLogs()
    : await walletApi.pointLogs();
  logs.value = r.data || r || [];
}
onMounted(load);

function time(t) {
  if (!t) return '';
  const d = new Date(t);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

async function recharge() {
  router.push('/recharge');
}

function logIcon(log) {
  const isIn = (tab.value === 'balance' ? +log.amount : +log.points) >= 0;
  return isIn ? 'plus' : 'minus';
}
function logIconClass(log) {
  const isIn = (tab.value === 'balance' ? +log.amount : +log.points) >= 0;
  return isIn ? 'in' : 'out';
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }

/* balance banner */
.balance-banner {
  position: relative;
  margin: 12px;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 100%);
  color: #fff;
  box-shadow: 0 8px 22px rgba(255, 77, 79, 0.3);
}
.bb-bg { position: absolute; inset: 0; pointer-events: none; }
.bb-c { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.13); }
.bb-c1 { width: 200px; height: 200px; top: -100px; right: -70px; }
.bb-c2 { width: 130px; height: 130px; bottom: -60px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.bb-inner { position: relative; z-index: 1; padding: 22px; }
.bb-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  opacity: 0.95;
}
.bb-amount {
  font-size: 40px;
  font-weight: 800;
  margin: 6px 0 16px;
  line-height: 1.1;
  letter-spacing: -0.5px;
}
.yen { font-size: 20px; font-weight: 600; margin-right: 2px; }
.bb-actions {
  display: flex;
  gap: 10px;
}
.bb-btn {
  background: rgba(255, 255, 255, 0.22);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  padding: 7px 18px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.bb-btn.primary {
  background: #fff;
  color: var(--color-primary);
  border-color: #fff;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
}

/* assets */
.assets-card {
  background: #fff;
  margin: 0 12px 12px;
  border-radius: 14px;
  padding: 18px 0;
  box-shadow: var(--shadow-card);
  display: flex;
  align-items: center;
}
.asset {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  cursor: pointer;
}
.asset-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 22px;
}
.asset-icon.orange { background: linear-gradient(135deg, #ffb800, #ff9d24); }
.asset-icon.purple { background: linear-gradient(135deg, #7367f0, #9b8aff); }
.asset-num { font-size: 18px; font-weight: 800; color: var(--color-text-primary); }
.asset-lab { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
.asset-divider { width: 1px; height: 30px; background: var(--color-divider); }

/* card */
.card {
  background: #fff;
  margin: 12px;
  border-radius: 14px;
  padding: 4px 0;
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.logs-tabs { padding: 0 4px; }

.logs { padding: 0 16px 8px; }
.log-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.log-row:last-child { border-bottom: 0; }
.lr-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}
.lr-icon.in { background: linear-gradient(135deg, #07c160, #2dd4a0); }
.lr-icon.out { background: linear-gradient(135deg, #ff4d4f, #ff7a45); }
.lr-info { flex: 1; min-width: 0; }
.lr-title { font-size: 14px; font-weight: 500; color: var(--color-text-primary); }
.lr-time { font-size: 11px; color: var(--color-text-secondary); margin-top: 2px; }
.lr-amt {
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.lr-amt.in { color: var(--color-success); }
.lr-amt.out { color: var(--color-primary); }
</style>
