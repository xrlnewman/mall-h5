<template>
  <div class="page">
    <!-- 自定义渐变 nav -->
    <div class="chat-nav">
      <van-icon name="arrow-left" size="20" color="#fff" @click="$router.back()" />
      <div class="cn-info">
        <van-image
          v-if="conversation?.merchant?.logo"
          :src="conversation.merchant.logo"
          round
          width="32"
          height="32"
          class="cn-avatar"
        />
        <div v-else class="cn-avatar-fallback">
          <van-icon name="shop-o" color="#fff" />
        </div>
        <div class="cn-text">
          <div class="cn-name">{{ conversation?.merchant?.name || '客服' }}</div>
          <div class="cn-status" :class="connState">
            <span class="cn-dot"></span>
            {{ connStateText }}
          </div>
        </div>
      </div>
      <van-icon name="ellipsis" size="20" color="#fff" />
    </div>

    <!-- 消息列表 -->
    <div ref="msgListEl" class="msg-list">
      <div class="msg-date-sep">{{ todayLabel }}</div>

      <div
        v-for="m in messages"
        :key="m.id"
        class="msg"
        :class="m.sender_type"
      >
        <van-image
          v-if="m.sender_type === 'agent'"
          :src="conversation?.merchant?.logo || 'https://picsum.photos/seed/cs/80/80'"
          round
          width="36"
          height="36"
          class="msg-avatar"
        />

        <div class="bubble-wrap">
          <div class="bubble">
            <template v-if="m.content_type === 'text'">
              {{ m.content }}
            </template>
            <van-image
              v-else-if="m.content_type === 'image'"
              :src="m.content"
              width="160"
              radius="10"
              class="bubble-img"
            />
            <div v-else-if="m.content_type === 'product'" class="card-product">
              <van-image :src="m.meta?.image" width="50" height="50" radius="6" />
              <div class="cp-info">
                <div class="cp-name">{{ m.meta?.name }}</div>
                <div v-if="m.meta?.price" class="cp-price">¥{{ m.meta.price }}</div>
              </div>
            </div>
            <div v-else>{{ m.content }}</div>
          </div>
        </div>

        <van-image
          v-if="m.sender_type === 'user'"
          :src="m.sender_avatar || 'https://picsum.photos/seed/me/80/80'"
          round
          width="36"
          height="36"
          class="msg-avatar"
        />
      </div>

      <div v-if="!messages.length" class="empty-msg">
        <van-icon name="chat-o" size="48" color="#c8c9cc" />
        <div>开始对话吧</div>
      </div>
    </div>

    <!-- 输入栏 -->
    <div class="input-bar safe-bottom">
      <button class="ib-btn">
        <van-icon name="add-o" size="22" />
      </button>
      <div class="ib-input-wrap">
        <input
          v-model="input"
          placeholder="输入消息..."
          class="ib-input"
          @keyup.enter="send"
        />
      </div>
      <button
        class="ib-send"
        :class="{ active: input.trim() }"
        :disabled="!input.trim()"
        @click="send"
      >
        发送
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { Icon as VanIcon, Image as VanImage, showToast } from 'vant'
import { im } from '@/api/v2'
import { connectEcho, subscribeConversation } from '@/utils/echo'

const route = useRoute()
const conversation = ref(null)
const messages = ref([])
const input = ref('')
const msgListEl = ref(null)
const connState = ref('connecting')
let pollTimer = null
let unsubscribe = null

const connStateText = computed(() => ({
  connecting: '连接中...',
  connected: '在线',
  fallback: '轮询中',
}[connState.value]))

const todayLabel = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

async function init() {
  const merchantId = +route.query.merchant_id
  if (!merchantId) return showToast('参数错误')
  try {
    const r = await im.start(merchantId)
    conversation.value = r?.data ?? r
    if (!conversation.value?.id) return showToast('会话创建失败')
    await loadMessages()
    await setupRealtime()
  } catch (e) { showToast(e.message || '加载失败') }
}

async function setupRealtime() {
  try {
    await connectEcho()
    unsubscribe = await subscribeConversation(conversation.value.id, (msg) => {
      if (messages.value.find(m => m.id === msg.id)) return
      messages.value.push(msg)
      scrollToBottom()
    })
    connState.value = 'connected'
  } catch (e) {
    connState.value = 'fallback'
    pollTimer = setInterval(loadMessages, 5000)
  }
}

async function loadMessages() {
  if (!conversation.value?.id) return
  try {
    const r = await im.messages(conversation.value.id)
    const list = r?.data?.data ?? r?.data ?? r ?? []
    messages.value = Array.isArray(list) ? list.slice().reverse() : []
    await nextTick()
    scrollToBottom()
  } catch (e) { /* 静默 */ }
}

async function send() {
  const text = input.value.trim()
  if (!text) return
  input.value = ''
  try {
    const r = await im.send(conversation.value.id, { content: text, content_type: 'text' })
    const msg = r?.data ?? r
    if (msg?.id && !messages.value.find(m => m.id === msg.id)) {
      messages.value.push(msg)
      await nextTick()
      scrollToBottom()
    }
  } catch (e) { showToast(e.message || '发送失败') }
}

async function scrollToBottom() {
  await nextTick()
  msgListEl.value?.scrollTo({ top: msgListEl.value.scrollHeight, behavior: 'smooth' })
}

onMounted(init)
onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
  if (unsubscribe) unsubscribe()
})
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--color-bg);
  overflow: hidden;
}

/* nav */
.chat-nav {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: calc(env(safe-area-inset-top, 0px) + 6px) 12px 8px;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 100%);
  color: #fff;
  box-shadow: 0 2px 10px rgba(255, 77, 79, 0.2);
  position: relative;
  z-index: 10;
}
.cn-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.cn-avatar { border: 2px solid #fff; }
.cn-avatar-fallback {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.2);
  border: 2px solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cn-text { min-width: 0; }
.cn-name {
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cn-status {
  font-size: 11px;
  opacity: 0.92;
  display: flex;
  align-items: center;
  gap: 4px;
}
.cn-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #07c160;
  box-shadow: 0 0 0 2px rgba(7, 193, 96, 0.3);
}
.cn-status.connecting .cn-dot { background: #ff9d24; box-shadow: 0 0 0 2px rgba(255, 157, 36, 0.3); }
.cn-status.fallback .cn-dot { background: #c8c9cc; box-shadow: 0 0 0 2px rgba(200, 201, 204, 0.3); }

/* msg-list */
.msg-list {
  flex: 1;
  overflow-y: auto;
  padding: 14px 12px;
  background: var(--color-bg);
}
.msg-date-sep {
  text-align: center;
  font-size: 11px;
  color: #fff;
  background: rgba(0, 0, 0, 0.18);
  border-radius: 999px;
  padding: 3px 12px;
  width: fit-content;
  margin: 0 auto 14px;
}

.msg {
  display: flex;
  margin-bottom: 14px;
  align-items: flex-end;
  gap: 8px;
}
.msg.user { flex-direction: row-reverse; }
.msg-avatar {
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}
.bubble-wrap {
  max-width: 70%;
  display: flex;
  flex-direction: column;
}
.bubble {
  background: #fff;
  padding: 10px 12px;
  border-radius: 12px;
  word-break: break-all;
  font-size: 14px;
  line-height: 1.5;
  color: var(--color-text-primary);
  box-shadow: var(--shadow-card);
  position: relative;
}
.msg.agent .bubble {
  border-top-left-radius: 4px;
}
.msg.user .bubble {
  background: linear-gradient(135deg, #ff7a45, #ff4d4f);
  color: #fff;
  border-top-right-radius: 4px;
  box-shadow: 0 3px 10px rgba(255, 77, 79, 0.25);
}
.bubble-img { display: block; }

.card-product {
  display: flex;
  gap: 8px;
  align-items: center;
  min-width: 180px;
}
.cp-info { flex: 1; min-width: 0; }
.cp-name {
  font-size: 13px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cp-price { font-size: 14px; font-weight: 700; color: var(--color-primary); margin-top: 2px; }
.msg.user .cp-price { color: #fff; }

.empty-msg {
  padding: 60px 0;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 13px;
}
.empty-msg :deep(.van-icon) { display: block; margin: 0 auto 10px; }

/* input-bar */
.input-bar {
  display: flex;
  align-items: center;
  padding: 8px 10px;
  gap: 8px;
  background: #fff;
  border-top: 1px solid var(--color-divider);
}
.ib-btn {
  background: transparent;
  border: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}
.ib-input-wrap {
  flex: 1;
  background: var(--color-bg);
  border-radius: 999px;
  padding: 0 14px;
  height: 36px;
  display: flex;
  align-items: center;
}
.ib-input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  width: 100%;
  color: var(--color-text-primary);
}
.ib-send {
  background: #f0f0f0;
  color: var(--color-text-secondary);
  border: none;
  border-radius: 999px;
  height: 32px;
  padding: 0 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.ib-send.active {
  background: var(--grad-red);
  color: #fff;
  box-shadow: 0 3px 8px rgba(255, 77, 79, 0.3);
}
</style>
