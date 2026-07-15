<template>
  <div class="page">
    <!-- 渐变 hero -->
    <div class="hero">
      <div class="hero-bg"></div>
      <div class="hero-nav">
        <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
        <span class="hero-nav-title">登录</span>
        <span style="width:20px"></span>
      </div>
      <div class="hero-body">
        <div class="logo-box">
          <div class="logo-circle">
            <van-icon name="shop-o" size="32" color="#fff" />
          </div>
        </div>
        <h1 class="hero-title">欢迎来到 Mall</h1>
        <p class="hero-sub">登录享专属优惠 · 新人首单立减 ¥10</p>
      </div>
    </div>

    <!-- 登录卡 -->
    <div class="login-card">
      <!-- tab 切换 -->
      <div class="tab-row">
        <div
          v-for="t in tabs"
          :key="t.val"
          class="tab-item"
          :class="{ active: mode === t.val }"
          @click="mode = t.val"
        >
          {{ t.label }}
        </div>
      </div>

      <!-- 表单 -->
      <van-form @submit="onSubmit" class="lf">
        <div class="field-card">
          <van-icon name="phone-o" class="ff-icon" />
          <input
            v-model="form.phone"
            class="ff-input"
            type="tel"
            maxlength="11"
            placeholder="请输入手机号"
            inputmode="numeric"
          />
        </div>

        <div v-if="mode === 'sms'" class="field-card">
          <van-icon name="passed" class="ff-icon" />
          <input
            v-model="form.code"
            class="ff-input"
            type="text"
            maxlength="6"
            placeholder="6 位短信验证码"
            inputmode="numeric"
          />
          <button
            type="button"
            class="ff-code-btn"
            :disabled="codeSent"
            @click="sendCode"
          >
            {{ codeSent ? `${countdown}s` : '获取验证码' }}
          </button>
        </div>

        <div v-else class="field-card">
          <van-icon name="lock" class="ff-icon" />
          <input
            v-model="form.password"
            class="ff-input"
            :type="showPwd ? 'text' : 'password'"
            placeholder="请输入密码"
          />
          <van-icon
            :name="showPwd ? 'eye-o' : 'closed-eye'"
            class="ff-eye"
            @click="showPwd = !showPwd"
          />
        </div>

        <button type="submit" class="btn-login">
          登录
        </button>

        <p class="muted">未注册的手机号将自动创建账号</p>

        <div class="agree">
          <van-icon :name="agree ? 'checked' : 'circle'" :color="agree ? '#ff4d4f' : '#c8c9cc'" @click="agree = !agree" />
          <span>已阅读并同意 <a>《用户协议》</a>和<a>《隐私政策》</a></span>
        </div>
      </van-form>
    </div>

    <!-- 第三方登录 -->
    <div class="other-login">
      <div class="ol-line">
        <span>其他登录方式</span>
      </div>
      <div class="ol-row">
        <div class="ol-icon wechat"><van-icon name="wechat" /></div>
        <div class="ol-icon qq"><van-icon name="qq" /></div>
        <div class="ol-icon weibo"><van-icon name="weibo" /></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  Form as VanForm, Icon as VanIcon, showSuccessToast, showToast,
} from 'vant';
import { authApi } from '@/api';
import { useUserStore } from '@/stores/user';

const router = useRouter();
const route = useRoute();
const user = useUserStore();

const tabs = [
  { val: 'sms', label: '验证码登录' },
  { val: 'pwd', label: '密码登录' },
];
const mode = ref('sms');
const form = ref({ phone: '', code: '', password: '' });
const codeSent = ref(false);
const countdown = ref(60);
const showPwd = ref(false);
const agree = ref(true);

async function sendCode() {
  if (!/^1\d{10}$/.test(form.value.phone)) return showToast('请输入正确的手机号');
  const data = await authApi.sendSmsCode(form.value.phone);
  if (import.meta.env.DEV && data?.code) form.value.code = data.code;
  codeSent.value = true;
  countdown.value = 60;
  const t = setInterval(() => { if (--countdown.value <= 0) { clearInterval(t); codeSent.value = false; } }, 1000);
  showSuccessToast('验证码已发送');
}

async function onSubmit() {
  if (!agree.value) return showToast('请先勾选用户协议');
  if (!/^1\d{10}$/.test(form.value.phone)) return showToast('请输入正确的手机号');
  await user.smsLogin(form.value.phone, form.value.code);
  showSuccessToast('登录成功');
  router.replace(route.query.redirect || '/profile');
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 30px;
}

/* hero */
.hero {
  position: relative;
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 16px 70px;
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
.hero-bg::before { width: 240px; height: 240px; top: -120px; right: -80px; }
.hero-bg::after { width: 160px; height: 160px; bottom: -60px; left: -40px; background: rgba(255, 255, 255, 0.08); }

.hero-nav, .hero-body { position: relative; z-index: 1; }
.hero-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 36px;
}
.hero-nav-title { font-size: 17px; font-weight: 700; }

.hero-body { text-align: center; padding-top: 16px; }
.logo-box { display: flex; justify-content: center; }
.logo-circle {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.22);
  border: 2px solid rgba(255, 255, 255, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}
.hero-title {
  font-size: 24px;
  font-weight: 800;
  margin: 14px 0 4px;
  letter-spacing: -0.5px;
}
.hero-sub { font-size: 12px; opacity: 0.92; margin: 0; }

/* login-card */
.login-card {
  margin: -48px 16px 12px;
  background: #fff;
  border-radius: 16px;
  padding: 18px 16px 20px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 2;
}

.tab-row {
  display: flex;
  gap: 18px;
  border-bottom: 1px solid var(--color-divider);
  padding-bottom: 12px;
  margin-bottom: 18px;
}
.tab-item {
  font-size: 14px;
  color: var(--color-text-secondary);
  font-weight: 600;
  cursor: pointer;
  position: relative;
  padding: 4px 0;
}
.tab-item.active {
  color: var(--color-primary);
  font-size: 15px;
  font-weight: 700;
}
.tab-item.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -13px;
  transform: translateX(-50%);
  width: 18px;
  height: 3px;
  border-radius: 2px;
  background: var(--grad-red);
}

/* form */
.field-card {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--color-bg);
  border-radius: 10px;
  padding: 0 14px;
  height: 46px;
  margin-bottom: 12px;
  border: 1.5px solid transparent;
  transition: border-color 0.15s;
}
.field-card:focus-within {
  border-color: var(--color-primary);
  background: #fff;
}
.ff-icon { color: var(--color-text-secondary); font-size: 18px; }
.ff-input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: var(--color-text-primary);
}
.ff-eye { color: var(--color-text-secondary); cursor: pointer; }
.ff-code-btn {
  background: transparent;
  border: none;
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding-left: 10px;
  border-left: 1px solid var(--color-divider);
}
.ff-code-btn:disabled {
  color: var(--color-text-secondary);
  cursor: not-allowed;
}

.btn-login {
  width: 100%;
  height: 46px;
  border-radius: 999px;
  border: none;
  background: var(--grad-red);
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(255, 77, 79, 0.32);
  margin-top: 8px;
}

.muted {
  text-align: center;
  margin: 14px 0 6px;
  font-size: 12px;
  color: var(--color-text-secondary);
}
.agree {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  cursor: pointer;
  justify-content: center;
}
.agree a { color: var(--color-primary); }

/* other login */
.other-login { padding: 16px; }
.ol-line {
  display: flex;
  align-items: center;
  text-align: center;
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-bottom: 16px;
}
.ol-line::before, .ol-line::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--color-divider);
  margin: 0 12px;
}
.ol-row {
  display: flex;
  justify-content: center;
  gap: 20px;
}
.ol-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 22px;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
}
.ol-icon.wechat { background: linear-gradient(135deg, #1aad19, #07c160); }
.ol-icon.qq { background: linear-gradient(135deg, #1989fa, #5cabff); }
.ol-icon.weibo { background: linear-gradient(135deg, #ff4d4f, #ff7a45); }
</style>
