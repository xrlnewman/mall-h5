<template>
  <div class="page">
    <van-nav-bar title="分销中心" left-arrow @click-left="$router.back()" class="nav" />

    <Skeleton v-if="loading" variant="product-detail" />

    <!-- 未申请 -->
    <template v-else-if="!info">
      <div class="apply-banner">
        <div class="ab-bg">
          <span class="ab-c ab-c1"></span>
          <span class="ab-c ab-c2"></span>
        </div>
        <div class="ab-inner">
          <div class="ab-icon">
            <van-icon name="medal" size="40" color="#fff" />
          </div>
          <h2 class="ab-title">成为分销员</h2>
          <p class="ab-sub">分享商品 · 好友下单 · 你得佣金</p>
        </div>
      </div>

      <div class="card features">
        <div class="section-bar">分销特权</div>
        <div class="feat-row">
          <div class="feat-icon red"><van-icon name="cash-back-record" /></div>
          <div class="feat-text">
            <div class="feat-name">一级返佣 <b>5%</b></div>
            <div class="feat-sub">好友下单立得</div>
          </div>
        </div>
        <div class="feat-row">
          <div class="feat-icon orange"><van-icon name="friends-o" /></div>
          <div class="feat-text">
            <div class="feat-name">二级返佣 <b>2%</b></div>
            <div class="feat-sub">好友的好友下单也有</div>
          </div>
        </div>
        <div class="feat-row">
          <div class="feat-icon green"><van-icon name="balance-o" /></div>
          <div class="feat-text">
            <div class="feat-name">T+7 自动结算</div>
            <div class="feat-sub">订单确认后 7 天到账</div>
          </div>
        </div>
        <div class="feat-row">
          <div class="feat-icon purple"><van-icon name="cash-on-deliver" /></div>
          <div class="feat-text">
            <div class="feat-name">灵活提现</div>
            <div class="feat-sub">提现到余额或微信</div>
          </div>
        </div>
      </div>

      <div class="apply-action">
        <button class="btn-apply" @click="apply">立即申请</button>
      </div>
    </template>

    <!-- 已是分销员 -->
    <template v-else>
      <!-- 佣金 banner -->
      <div class="overview-banner">
        <div class="ob-bg">
          <span class="ob-c ob-c1"></span>
          <span class="ob-c ob-c2"></span>
        </div>
        <div class="ob-inner">
          <div class="ob-label">可提现佣金</div>
          <div class="ob-amount">
            <span class="yen">¥</span>{{ info.available_commission }}
          </div>
          <div class="ob-stats">
            <div class="os-item">
              <div class="os-num">¥{{ info.total_commission }}</div>
              <div class="os-lab">累计佣金</div>
            </div>
            <div class="os-divider"></div>
            <div class="os-item">
              <div class="os-num">¥{{ info.settled_commission }}</div>
              <div class="os-lab">已结算</div>
            </div>
            <div class="os-divider"></div>
            <div class="os-item">
              <div class="os-num">{{ logs.length }}</div>
              <div class="os-lab">订单数</div>
            </div>
          </div>
          <button class="ob-btn" @click="withdraw">申请提现</button>
        </div>
      </div>

      <!-- 邀请码 -->
      <div class="card">
        <div class="section-bar">我的邀请码</div>
        <div class="invite-box">
          <div class="invite-code-wrap">
            <div class="invite-label">邀请码</div>
            <div class="invite-code">{{ info.invite_code }}</div>
          </div>
          <button class="btn-copy" @click="copyCode">
            <van-icon name="orders-o" /> 复制
          </button>
        </div>
        <div class="invite-tip">
          <van-icon name="info-o" />
          把这个邀请码或链接发给好友，他注册并下单后你赚佣金
        </div>
        <button class="btn-share" @click="share">
          <van-icon name="share-o" /> 立即分享
        </button>
      </div>

      <!-- 佣金明细 -->
      <div class="card">
        <div class="section-bar">佣金明细</div>
        <van-empty v-if="!logs.length" image="search" description="还没有佣金记录" image-size="80" />
        <div v-else>
          <div v-for="log in logs" :key="log.id" class="log-card">
            <div class="log-head">
              <span class="log-type" :class="log.level.toLowerCase()">
                <van-icon name="medal" />
                {{ log.level === 'L1' ? '一级返佣' : '二级返佣' }}
              </span>
              <span class="log-amount" :class="log.status">¥{{ log.commission }}</span>
            </div>
            <div class="log-body">
              <span>订单 #{{ log.order_id }} · ¥{{ log.order_amount }}</span>
              <van-tag size="mini" :type="statusType(log.status)" round>{{ statusText(log.status) }}</van-tag>
            </div>
            <div class="log-time">{{ formatTime(log.created_at) }}</div>
          </div>
        </div>
      </div>
    </template>

    <!-- 提现表单 -->
    <van-popup v-model:show="showWithdraw" position="bottom" round :style="{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }">
      <div class="wd-sheet">
        <div class="wd-head">
          <span>申请提现</span>
          <van-icon name="cross" @click="showWithdraw = false" />
        </div>
        <div class="wd-balance">
          可提现佣金 <b>¥{{ info?.available_commission || 0 }}</b>
        </div>
        <van-field
          v-model="withdrawAmount"
          type="number"
          label="提现金额"
          placeholder="请输入提现金额"
          :border="false"
          class="wd-field"
        >
          <template #left-icon><span class="wd-yen">¥</span></template>
          <template #button>
            <span class="wd-all" @click="withdrawAmount = String(info?.available_commission || 0)">全部</span>
          </template>
        </van-field>
        <div class="wd-channel">
          <div class="wd-channel-label">提现方式</div>
          <div class="wd-channel-opts">
            <span
              v-for="opt in withdrawChannels"
              :key="opt.value"
              class="wd-channel-opt"
              :class="{ on: withdrawChannel === opt.value }"
              @click="withdrawChannel = opt.value"
            >
              <van-icon :name="opt.icon" /> {{ opt.text }}
            </span>
          </div>
        </div>
        <button class="wd-submit" :disabled="submitting" @click="submitWithdraw">
          <van-loading v-if="submitting" size="18" color="#fff" />
          <span v-else>确认提现</span>
        </button>
        <div class="wd-tip">T+7 自动结算，预计 1-3 个工作日到账</div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  NavBar as VanNavBar, Icon as VanIcon, Empty as VanEmpty, Tag as VanTag,
  Popup as VanPopup, Field as VanField, Loading as VanLoading,
  showToast, showSuccessToast,
} from 'vant'
import Skeleton from '@/components/Skeleton.vue'
import { distributor } from '@/api/v2'

const info = ref(null)
const logs = ref([])
const loading = ref(true)
const showWithdraw = ref(false)
const withdrawAmount = ref('')
const withdrawChannel = ref('balance')
const submitting = ref(false)
const withdrawChannels = [
  { value: 'balance', text: '提现到余额', icon: 'balance-o' },
  { value: 'wechat', text: '提现到微信', icon: 'wechat' },
]

const statusText = (s) => ({ pending: '待结算', settled: '已到账', cancelled: '已取消' }[s] || s)
const statusType = (s) => ({ pending: 'warning', settled: 'success', cancelled: 'default' }[s])
const formatTime = (t) => new Date(t).toLocaleString()

async function load() {
  try {
    const r = await distributor.me()
    info.value = r.data
    if (info.value) {
      const l = await distributor.commissions()
      logs.value = l.data?.data ?? l.data ?? []
    }
  } finally { loading.value = false }
}
async function apply() {
  try {
    await distributor.apply()
    showToast('申请已提交')
    load()
  } catch (e) { showToast(e.message) }
}
function copyCode() {
  navigator.clipboard.writeText(info.value.invite_code).then(() => showToast('已复制'))
}
function share() {
  const url = `${location.origin}/register?ref=${info.value.invite_code}`
  if (navigator.share) navigator.share({ title: '邀请你', text: '快来注册领新人礼', url })
  else navigator.clipboard.writeText(url).then(() => showToast('链接已复制'))
}
function withdraw() {
  withdrawAmount.value = ''
  withdrawChannel.value = 'balance'
  showWithdraw.value = true
}
async function submitWithdraw() {
  if (submitting.value) return
  const amount = Number(withdrawAmount.value)
  const available = Number(info.value?.available_commission || 0)
  if (!amount || amount <= 0) { showToast('请输入正确的提现金额'); return }
  if (amount > available) { showToast('超出可提现佣金'); return }
  submitting.value = true
  try {
    await distributor.withdraw({ amount, channel: withdrawChannel.value })
    showSuccessToast('提现申请已提交')
    showWithdraw.value = false
    load()
  } catch (e) {
    showToast(e.message || '提现失败')
  } finally {
    submitting.value = false
  }
}
onMounted(load)
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}
.nav { --van-nav-bar-background: #fff; }

/* apply banner */
.apply-banner {
  position: relative;
  margin: 12px;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, #ff7a45 0%, #ff4d4f 50%, #d9363e 100%);
  color: #fff;
  box-shadow: 0 8px 22px rgba(255, 77, 79, 0.32);
}
.ab-bg, .ob-bg { position: absolute; inset: 0; pointer-events: none; }
.ab-c, .ob-c { position: absolute; border-radius: 50%; background: rgba(255, 255, 255, 0.13); }
.ab-c1, .ob-c1 { width: 200px; height: 200px; top: -100px; right: -60px; }
.ab-c2, .ob-c2 { width: 130px; height: 130px; bottom: -60px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.ab-inner {
  position: relative;
  z-index: 1;
  padding: 24px 20px;
  text-align: center;
}
.ab-icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.18);
  border: 3px solid rgba(255, 255, 255, 0.3);
  margin: 0 auto 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ab-title { font-size: 22px; font-weight: 800; margin: 0 0 6px; }
.ab-sub { font-size: 13px; opacity: 0.92; margin: 0; }

/* features */
.features { padding: 16px; }
.feat-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.feat-row:last-child { border-bottom: 0; }
.feat-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}
.feat-icon.red { background: var(--grad-red); }
.feat-icon.orange { background: linear-gradient(135deg, #ff9d24, #ff7a45); }
.feat-icon.green { background: linear-gradient(135deg, #52c41a, #2dd4a0); }
.feat-icon.purple { background: linear-gradient(135deg, #7367f0, #9b8aff); }
.feat-text { flex: 1; }
.feat-name { font-size: 14px; font-weight: 600; }
.feat-name b { color: var(--color-primary); }
.feat-sub { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }

.apply-action { padding: 12px 16px 20px; }
.btn-apply {
  width: 100%;
  height: 46px;
  border-radius: 999px;
  border: none;
  background: var(--grad-red);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(255, 77, 79, 0.35);
  cursor: pointer;
}

/* overview banner */
.overview-banner {
  position: relative;
  margin: 12px;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(135deg, #ff9d24 0%, #ff4d4f 60%, #d9363e 100%);
  color: #fff;
  box-shadow: 0 8px 22px rgba(255, 77, 79, 0.3);
}
.ob-inner {
  position: relative;
  z-index: 1;
  padding: 20px 18px;
  text-align: center;
}
.ob-label { font-size: 13px; opacity: 0.92; }
.ob-amount {
  font-size: 38px;
  font-weight: 800;
  margin: 6px 0 14px;
  letter-spacing: -0.5px;
}
.yen { font-size: 20px; font-weight: 600; margin-right: 2px; }
.ob-stats {
  display: flex;
  align-items: center;
  padding: 14px 0;
  margin: 0 -4px;
  border-top: 1px solid rgba(255, 255, 255, 0.22);
  border-bottom: 1px solid rgba(255, 255, 255, 0.22);
}
.os-item { flex: 1; text-align: center; }
.os-num { font-size: 16px; font-weight: 700; }
.os-lab { font-size: 11px; opacity: 0.9; margin-top: 2px; }
.os-divider { width: 1px; height: 22px; background: rgba(255, 255, 255, 0.28); }
.ob-btn {
  margin-top: 16px;
  background: #fff;
  color: var(--color-primary);
  border: none;
  border-radius: 999px;
  height: 38px;
  padding: 0 28px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
}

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

/* invite */
.invite-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, #fff5f5, #fff);
  border: 1px dashed #ffd6d7;
  border-radius: 10px;
  padding: 12px 14px;
}
.invite-code-wrap { flex: 1; }
.invite-label { font-size: 11px; color: var(--color-text-secondary); }
.invite-code {
  font-family: ui-monospace, Menlo, monospace;
  font-size: 22px;
  font-weight: 800;
  color: var(--color-primary);
  letter-spacing: 2px;
  margin-top: 2px;
}
.btn-copy {
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  height: 30px;
  padding: 0 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.invite-tip {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin: 10px 2px 14px;
  display: flex;
  align-items: center;
  gap: 4px;
}
.btn-share {
  width: 100%;
  height: 42px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #ff9d24, #ff7a45);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 157, 36, 0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

/* log */
.log-card {
  padding: 12px 0;
  border-bottom: 1px dashed #f2f2f2;
}
.log-card:last-child { border-bottom: 0; }
.log-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.log-type {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 13px;
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: 600;
}
.log-type.l2 {
  color: var(--color-orange);
  background: var(--color-orange-soft);
}
.log-amount {
  font-size: 17px;
  font-weight: 800;
  color: var(--color-orange);
}
.log-amount.settled { color: var(--color-success); }
.log-amount.cancelled { color: var(--color-text-secondary); text-decoration: line-through; }
.log-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--color-text-secondary);
  margin: 4px 0;
}
.log-time { font-size: 11px; color: #aaa; }

/* 提现表单 */
.wd-sheet { padding: 18px 18px 22px; }
.wd-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text-primary);
}
.wd-head .van-icon { color: var(--color-text-secondary); cursor: pointer; }
.wd-balance {
  margin: 14px 0 6px;
  font-size: 13px;
  color: var(--color-text-secondary);
}
.wd-balance b { color: var(--color-primary); font-size: 16px; }
.wd-field {
  background: var(--color-bg);
  border-radius: 10px;
  margin-top: 8px;
  align-items: center;
}
.wd-yen { color: var(--color-primary); font-weight: 700; font-size: 18px; }
.wd-all { color: var(--color-primary); font-size: 13px; font-weight: 600; cursor: pointer; }
.wd-channel { margin-top: 16px; }
.wd-channel-label { font-size: 13px; color: var(--color-text-primary); font-weight: 600; margin-bottom: 8px; }
.wd-channel-opts { display: flex; gap: 10px; }
.wd-channel-opt {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 10px 0;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: var(--color-bg);
  font-size: 13px;
  color: var(--color-text-regular);
  cursor: pointer;
}
.wd-channel-opt.on {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-weight: 600;
}
.wd-submit {
  width: 100%;
  height: 46px;
  margin-top: 20px;
  border: none;
  border-radius: 999px;
  background: var(--grad-red);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(255, 77, 79, 0.35);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.wd-submit:disabled { opacity: 0.7; }
.wd-tip { text-align: center; font-size: 12px; color: var(--color-text-placeholder); margin-top: 12px; }
</style>
