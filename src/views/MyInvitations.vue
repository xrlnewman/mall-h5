<template>
  <div class="page">
    <!-- 渐变头部 -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-title">邀请好友</span>
        <van-icon name="question-o" size="20" color="#fff" />
      </div>

      <div class="hero-body">
        <h2 class="hero-h2">邀请好友 · 双双有礼</h2>
        <p class="hero-p">好友注册得 30 积分，TA 下单后你得 50 积分 + 5 元</p>

        <div class="code-card">
          <div class="cc-label">我的专属邀请码</div>
          <div class="cc-code">{{ stats.invite_code || '加载中...' }}</div>
          <button class="cc-copy" @click="copyCode">
            <van-icon name="orders-o" /> 复制邀请码
          </button>
        </div>
      </div>
    </div>

    <!-- 统计 -->
    <div class="stats-card">
      <div class="stat">
        <div class="stat-num">{{ stats.total_invited || 0 }}</div>
        <div class="stat-lab">邀请总数</div>
      </div>
      <div class="stat-divider"></div>
      <div class="stat">
        <div class="stat-num">{{ stats.rewarded || 0 }}</div>
        <div class="stat-lab">已奖励</div>
      </div>
      <div class="stat-divider"></div>
      <div class="stat">
        <div class="stat-num">¥{{ stats.total_commission || 0 }}</div>
        <div class="stat-lab">累计佣金</div>
      </div>
    </div>

    <div class="actions">
      <button class="btn-share" @click="share">
        <van-icon name="share-o" />
        立即分享邀请
      </button>
    </div>

    <!-- 规则 -->
    <div class="card">
      <div class="section-bar">邀请流程</div>
      <div class="step">
        <div class="step-num">1</div>
        <div class="step-text">
          <div class="step-title">分享邀请码或链接给好友</div>
          <div class="step-sub">让好友扫码或点击链接</div>
        </div>
      </div>
      <div class="step-line"></div>
      <div class="step">
        <div class="step-num">2</div>
        <div class="step-text">
          <div class="step-title">好友注册并完成手机绑定</div>
          <div class="step-sub">绑定即可获得新人礼</div>
        </div>
      </div>
      <div class="step-line"></div>
      <div class="step">
        <div class="step-num">3</div>
        <div class="step-text">
          <div class="step-title">好友完成首单支付</div>
          <div class="step-sub">订单金额 > 0 即可</div>
        </div>
      </div>
      <div class="step-line"></div>
      <div class="step">
        <div class="step-num">4</div>
        <div class="step-text">
          <div class="step-title">系统自动结算奖励</div>
          <div class="step-sub">积分 + 佣金到账</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Icon as VanIcon, showToast } from 'vant'
import request from '@/utils/request'

const stats = ref({})

onMounted(async () => {
  const r = await request.get('/distributor/me')
  stats.value = r.data || {}
})

function copyCode() {
  navigator.clipboard.writeText(stats.value.invite_code).then(() => showToast('已复制'))
}
function share() {
  const url = `${location.origin}/register?ref=${stats.value.invite_code}`
  if (navigator.share) navigator.share({ title: '邀请你', text: '注册即得新人礼', url })
  else navigator.clipboard.writeText(url).then(() => showToast('链接已复制'))
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 20px;
}

/* hero */
.hero {
  position: relative;
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 16px 60px;
  color: #fff;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ff5722 0%, #ff9800 60%, #ffb800 100%);
  z-index: 0;
}
.hero-bg::before, .hero-bg::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
}
.hero-bg::before { width: 220px; height: 220px; top: -110px; right: -70px; }
.hero-bg::after { width: 140px; height: 140px; bottom: -60px; left: -40px; background: rgba(255, 255, 255, 0.08); }

.hero-nav, .hero-body { position: relative; z-index: 1; }
.hero-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 36px;
}
.hero-title { font-size: 17px; font-weight: 700; }
.hero-h2 {
  font-size: 22px;
  font-weight: 800;
  margin: 14px 0 4px;
  letter-spacing: -0.3px;
}
.hero-p { font-size: 13px; opacity: 0.92; margin: 0 0 16px; }

.code-card {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 14px;
  padding: 16px;
  text-align: center;
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.18);
}
.cc-label { font-size: 12px; opacity: 0.9; }
.cc-code {
  font-size: 30px;
  font-weight: 800;
  font-family: ui-monospace, Menlo, monospace;
  letter-spacing: 6px;
  margin: 6px 0 12px;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
.cc-copy {
  background: #fff;
  color: var(--color-primary);
  border: none;
  border-radius: 999px;
  padding: 7px 18px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
}

/* stats */
.stats-card {
  background: #fff;
  margin: -40px 12px 12px;
  border-radius: 14px;
  padding: 18px 0;
  box-shadow: var(--shadow-card);
  display: flex;
  align-items: center;
  position: relative;
  z-index: 2;
}
.stat { flex: 1; text-align: center; }
.stat-num {
  font-size: 20px;
  font-weight: 800;
  color: var(--color-primary);
}
.stat-lab {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}
.stat-divider { width: 1px; height: 26px; background: var(--color-divider); }

/* actions */
.actions { padding: 0 12px 12px; }
.btn-share {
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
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

/* step */
.step {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 0;
}
.step-num {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--grad-red);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.3);
}
.step-text { flex: 1; }
.step-title { font-size: 14px; font-weight: 600; }
.step-sub { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
.step-line {
  width: 2px;
  height: 14px;
  background: linear-gradient(to bottom, var(--color-primary), var(--color-orange));
  margin-left: 14px;
  border-radius: 1px;
  opacity: 0.5;
}
</style>
