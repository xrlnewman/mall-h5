<template>
  <div class="page">
    <!-- 渐变头部 -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-title">每日签到</span>
        <van-icon name="question-o" size="20" color="#fff" />
      </div>
      <div class="hero-body">
        <div class="streak-row">
          <div class="streak-num">{{ status.streak || 0 }}</div>
          <div class="streak-text">
            <div>连续签到</div>
            <div class="streak-sub">坚持签到，奖励加倍</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 签到日历卡 -->
    <div class="card cal-card">
      <div class="cal-title">本周签到</div>
      <div class="week">
        <div
          v-for="(d, i) in 7"
          :key="i"
          class="day"
          :class="{ signed: i < (status.streak || 0), today: i === (status.streak || 0) }"
        >
          <div class="dot">
            <van-icon v-if="i < (status.streak || 0)" name="success" />
            <span v-else>{{ i + 1 }}</span>
          </div>
          <div class="label">+{{ [5,5,5,10,10,10,30][i] }}</div>
        </div>
      </div>
      <button
        class="btn-sign"
        :class="{ done: status.signed_today }"
        :disabled="status.signed_today || signing"
        @click="doSign"
      >
        <van-loading v-if="signing" size="16" color="#fff" />
        <span v-else-if="status.signed_today">
          <van-icon name="success" /> 今日已签
        </span>
        <span v-else>
          <van-icon name="gift-o" /> 立即签到 领取奖励
        </span>
      </button>
    </div>

    <!-- 任务列表 -->
    <div class="tasks">
      <div class="task-head">
        <span class="task-head-title">今日任务</span>
        <span class="task-head-sub">完成任务赚更多</span>
      </div>
      <div v-for="t in tasks" :key="t.task.id" class="task-card">
        <div class="task-icon" :class="t.completed ? 'done' : ''">
          <van-icon :name="t.completed ? 'success' : 'medal-o'" />
        </div>
        <div class="task-info">
          <div class="task-name">{{ t.task.name }}</div>
          <div class="task-desc">{{ t.task.description }}</div>
          <div class="task-reward">
            <span v-if="t.task.reward?.points" class="reward-chip">
              <van-icon name="medal-o" /> +{{ t.task.reward.points }} 积分
            </span>
            <span v-if="t.task.reward?.balance" class="reward-chip orange">
              <van-icon name="balance-o" /> +¥{{ t.task.reward.balance }}
            </span>
          </div>
        </div>
        <div v-if="t.completed" class="task-tag done">已完成</div>
        <button v-else class="task-btn" @click="$router.push('/')">去完成</button>
      </div>

      <van-empty v-if="!tasks.length" description="暂无任务" image-size="80" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Empty as VanEmpty, Icon as VanIcon, Loading as VanLoading, showToast } from 'vant'
import { member } from '@/api/v2'

const status = ref({})
const tasks = ref([])
const signing = ref(false)

async function load() {
  const [a, b] = await Promise.all([member.signStatus(), member.tasks()])
  status.value = a.data || {}
  tasks.value = b.data || []
}
async function doSign() {
  signing.value = true
  try {
    const r = await member.sign()
    showToast(`签到成功 +${r.data.points} 积分`)
    load()
  } catch (e) { showToast(e.message || '签到失败') }
  finally { signing.value = false }
}
onMounted(load)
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
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 16px 50px;
  color: #fff;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 60%, #ffb800 100%);
  z-index: 0;
}
.hero-bg::before, .hero-bg::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
}
.hero-bg::before { width: 220px; height: 220px; top: -110px; right: -70px; }
.hero-bg::after { width: 140px; height: 140px; bottom: -50px; left: -30px; background: rgba(255, 255, 255, 0.08); }

.hero-nav, .hero-body { position: relative; z-index: 1; }
.hero-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 36px;
}
.hero-title { font-size: 17px; font-weight: 700; }

.streak-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-top: 16px;
}
.streak-num {
  font-size: 56px;
  font-weight: 800;
  line-height: 1;
  text-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.streak-text { font-size: 15px; font-weight: 600; }
.streak-sub { font-size: 12px; opacity: 0.92; font-weight: 400; margin-top: 4px; }

/* cal-card */
.card {
  background: #fff;
  border-radius: 14px;
  box-shadow: var(--shadow-card);
}
.cal-card {
  margin: -34px 12px 12px;
  padding: 16px;
  position: relative;
  z-index: 2;
}
.cal-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 14px;
  padding-left: 10px;
  position: relative;
}
.cal-title::before {
  content: '';
  position: absolute;
  left: 0; top: 50%;
  transform: translateY(-50%);
  width: 3px; height: 13px;
  border-radius: 2px;
  background: var(--grad-red);
}

.week {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
.day {
  text-align: center;
  flex: 1;
}
.dot {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f5f6f8;
  color: #c8c9cc;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  margin: 0 auto 5px;
  font-weight: 600;
  border: 2px solid transparent;
}
.day.signed .dot {
  background: var(--grad-red);
  color: #fff;
  border-color: #fff;
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.35);
}
.day.today .dot {
  background: #fff;
  color: var(--color-primary);
  border-color: var(--color-primary);
  animation: pulse 1.5s ease-in-out infinite;
}
.label {
  font-size: 11px;
  color: var(--color-orange);
  font-weight: 600;
}
.day.signed .label { color: var(--color-success); }

.btn-sign {
  width: 100%;
  height: 44px;
  border-radius: 999px;
  border: none;
  background: var(--grad-red);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(255, 77, 79, 0.32);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.btn-sign.done {
  background: #f0f0f0;
  color: var(--color-text-secondary);
  box-shadow: none;
}
.btn-sign:disabled { opacity: 0.85; cursor: not-allowed; }

/* tasks */
.tasks { padding: 4px 12px 20px; }
.task-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 10px 4px 12px;
}
.task-head-title { font-size: 15px; font-weight: 700; }
.task-head-sub { font-size: 12px; color: var(--color-text-secondary); }

.task-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: var(--shadow-card);
}
.task-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #fff5f5, #ffe7e7);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.task-icon.done {
  background: linear-gradient(135deg, #e6f7ec, #d3f0e0);
  color: var(--color-success);
}
.task-info { flex: 1; min-width: 0; }
.task-name { font-size: 14px; font-weight: 600; }
.task-desc { font-size: 12px; color: var(--color-text-secondary); margin: 3px 0 6px; }
.task-reward { display: flex; gap: 6px; flex-wrap: wrap; }
.reward-chip {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  color: var(--color-primary);
  background: var(--color-primary-light);
  border-radius: 4px;
  padding: 2px 6px;
}
.reward-chip.orange {
  color: var(--color-orange);
  background: var(--color-orange-soft);
}
.task-tag.done {
  background: #e6f7ec;
  color: var(--color-success);
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  flex-shrink: 0;
}
.task-btn {
  background: var(--grad-red);
  color: #fff;
  border: none;
  border-radius: 999px;
  height: 30px;
  padding: 0 14px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.25);
  cursor: pointer;
  flex-shrink: 0;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 77, 79, 0.6); }
  50% { transform: scale(1.05); box-shadow: 0 0 0 6px rgba(255, 77, 79, 0); }
}
</style>
