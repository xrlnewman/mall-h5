<template>
  <div class="page">
    <van-nav-bar title="余额充值" left-arrow @click-left="$router.back()" class="nav" />

    <!-- 余额 banner -->
    <div class="balance-banner">
      <div class="bb-bg">
        <span class="bb-c bb-c1"></span>
        <span class="bb-c bb-c2"></span>
      </div>
      <div class="bb-inner">
        <div class="bb-label">
          <van-icon name="balance-o" />
          当前余额
        </div>
        <div class="bb-amount">
          <span class="yen">¥</span>{{ user?.balance || 0 }}
        </div>
        <div class="bb-tip">充值后可用于商城消费</div>
      </div>
    </div>

    <!-- 充值金额 -->
    <div class="card">
      <div class="section-bar">选择充值金额</div>
      <div class="amounts">
        <div
          v-for="amt in options"
          :key="amt"
          class="amt-item"
          :class="{ active: selected === amt && !customMode }"
          @click="selectAmount(amt)"
        >
          <div class="amt-val">¥{{ amt }}</div>
          <div v-if="amt >= 200" class="bonus">
            <van-icon name="gift-o" />
            送 ¥{{ +(amt * 0.05).toFixed(2) }}
          </div>
        </div>
        <div
          class="amt-item custom"
          :class="{ active: customMode }"
          @click="useCustom"
        >
          <van-icon name="edit" />
          自定义
        </div>
      </div>
      <van-field
        v-if="customMode"
        v-model="custom"
        type="number"
        placeholder="请输入金额，最少 1 元"
        class="custom-field"
      >
        <template #left-icon><span class="cny">¥</span></template>
      </van-field>
    </div>

    <!-- 支付方式 -->
    <div class="card">
      <div class="section-bar">支付方式</div>
      <div class="pay-options">
        <div
          class="pay-item"
          :class="{ active: payMethod === 'wechat' }"
          @click="payMethod = 'wechat'"
        >
          <div class="pay-icon wechat">
            <van-icon name="wechat-pay" />
          </div>
          <div class="pay-info">
            <div class="pay-name">微信支付</div>
            <div class="pay-sub">推荐使用</div>
          </div>
          <div class="pay-radio">
            <span v-if="payMethod === 'wechat'" class="pr-dot"></span>
          </div>
        </div>
        <div
          class="pay-item"
          :class="{ active: payMethod === 'alipay' }"
          @click="payMethod = 'alipay'"
        >
          <div class="pay-icon alipay">
            <van-icon name="alipay" />
          </div>
          <div class="pay-info">
            <div class="pay-name">支付宝</div>
            <div class="pay-sub">使用余额或花呗</div>
          </div>
          <div class="pay-radio">
            <span v-if="payMethod === 'alipay'" class="pr-dot"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- 充值说明 -->
    <div class="card tip-card">
      <div class="tip-line"><van-icon name="info-o" /> 充值后不可退回，请确认金额</div>
      <div class="tip-line"><van-icon name="info-o" /> 满 ¥200 享 5% 赠送</div>
      <div class="tip-line"><van-icon name="info-o" /> 客服热线 400-888-8888</div>
    </div>

    <!-- 底栏 -->
    <div class="sticky-bar safe-bottom">
      <div class="sb-info">
        <div class="sb-lab">合计支付</div>
        <div class="sb-amount">¥{{ finalAmount.toFixed(2) }}</div>
      </div>
      <button
        class="sb-btn"
        :disabled="finalAmount < 1 || paying"
        @click="onSubmit"
      >
        <van-loading v-if="paying" size="16" color="#fff" />
        <span v-else>立即充值</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  NavBar as VanNavBar, Icon as VanIcon, Field as VanField, Loading as VanLoading,
  showToast,
} from 'vant'
import { member } from '@/api/v2'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const user = computed(() => userStore.info)
const options = ref([10, 50, 100, 200, 500, 1000])
const selected = ref(100)
const custom = ref('')
const customMode = ref(false)
const payMethod = ref('wechat')
const paying = ref(false)

const finalAmount = computed(() => customMode.value ? (+custom.value || 0) : selected.value)

function selectAmount(amt) { selected.value = amt; custom.value = ''; customMode.value = false }
function useCustom() { customMode.value = true; custom.value = '' }

async function onSubmit() {
  if (finalAmount.value < 1) return showToast('金额至少 1 元')
  paying.value = true
  try {
    const r = await member.recharge({ amount: finalAmount.value, pay_method: payMethod.value })
    showToast('订单已创建，调起支付...')
  } catch (e) { showToast(e.message) }
  finally { paying.value = false }
}

onMounted(async () => {
  try { const r = await member.rechargeOptions(); options.value = r.data || options.value } catch {}
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 80px;
}
.nav { --van-nav-bar-background: #fff; }

/* 余额 banner */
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

.bb-inner { position: relative; z-index: 1; padding: 22px; text-align: center; }
.bb-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  opacity: 0.92;
}
.bb-amount {
  font-size: 40px;
  font-weight: 800;
  margin: 6px 0 4px;
  line-height: 1.1;
  letter-spacing: -0.5px;
}
.yen { font-size: 20px; font-weight: 600; margin-right: 2px; }
.bb-tip { font-size: 12px; opacity: 0.9; }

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
  margin-bottom: 14px;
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

/* amounts */
.amounts {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 10px;
}
.amt-item {
  border: 1.5px solid #f0f0f0;
  border-radius: 10px;
  padding: 14px 6px;
  text-align: center;
  background: #fafafa;
  cursor: pointer;
  position: relative;
  transition: all 0.15s;
}
.amt-item.active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.12);
}
.amt-val { font-size: 17px; font-weight: 700; }
.bonus {
  font-size: 10px;
  color: var(--color-orange);
  margin-top: 3px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.amt-item.custom {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-regular);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.custom-field {
  margin-top: 12px;
  border-radius: 8px;
  border: 1.5px solid var(--color-primary);
  background: var(--color-primary-light);
}
.cny { color: var(--color-primary); font-weight: 700; margin-right: 4px; }

/* pay */
.pay-options { display: flex; flex-direction: column; gap: 10px; }
.pay-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1.5px solid #f0f0f0;
  border-radius: 10px;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.15s;
}
.pay-item.active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}
.pay-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
.pay-icon.wechat { background: linear-gradient(135deg, #1aad19, #07c160); }
.pay-icon.alipay { background: linear-gradient(135deg, #1989fa, #5cabff); }
.pay-info { flex: 1; }
.pay-name { font-size: 14px; font-weight: 600; }
.pay-sub { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
.pay-radio {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid #ccc;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pay-item.active .pay-radio { border-color: var(--color-primary); }
.pr-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--color-primary);
}

/* tip-card */
.tip-card { padding: 14px 16px; }
.tip-line {
  font-size: 12px;
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 0;
}

/* sticky-bar */
.sticky-bar {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  gap: 12px;
}
.sb-info { flex: 1; }
.sb-lab { font-size: 11px; color: var(--color-text-secondary); }
.sb-amount {
  font-size: 22px;
  font-weight: 800;
  color: var(--color-primary);
  line-height: 1.1;
  margin-top: 2px;
}
.sb-btn {
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  height: 42px;
  padding: 0 32px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.sb-btn:disabled {
  background: #ccc;
  box-shadow: none;
  cursor: not-allowed;
}
</style>
