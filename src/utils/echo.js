/**
 * Laravel Echo 客户端 - 对接后端 Reverb
 *
 * 用法：
 *   import { connectEcho, getEcho, disconnectEcho } from '@/utils/echo'
 *   const echo = await connectEcho()
 *   const channel = echo.private(`im.conversation.${id}`)
 *   channel.listen('ImMessageReceived', (e) => { ... })
 *
 * 配置：在 .env 里 VITE_REVERB_* 配置后端 Reverb 信息
 */

import Echo from 'laravel-echo'
import Pusher from 'pusher-js'
import { useUserStore } from '@/stores/user'

let echoInstance = null
let connecting = null

window.Pusher = Pusher

/**
 * 懒加载连接：只在首次 listen 时连
 */
export function connectEcho() {
  if (echoInstance) return Promise.resolve(echoInstance)
  if (connecting) return connecting

  const userStore = useUserStore()
  if (!userStore.token) {
    return Promise.reject(new Error('未登录，无法连接 Echo'))
  }

  connecting = new Promise((resolve, reject) => {
    try {
      echoInstance = new Echo({
        broadcaster: 'reverb',
        key: import.meta.env.VITE_REVERB_APP_KEY || 'mall-app-key',
        wsHost: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
        wsPort: import.meta.env.VITE_REVERB_PORT || 8080,
        wssPort: import.meta.env.VITE_REVERB_PORT || 443,
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME || 'http') === 'https',
        enabledTransports: ['ws', 'wss'],
        authEndpoint: '/api/broadcasting/auth',
        auth: {
          headers: {
            Authorization: `Bearer ${userStore.token}`,
            Accept: 'application/json',
          },
        },
      })

      echoInstance.connector.pusher.connection.bind('connected', () => {
        console.log('[Echo] connected')
        resolve(echoInstance)
      })
      echoInstance.connector.pusher.connection.bind('error', (err) => {
        console.error('[Echo] error', err)
        reject(err)
      })
      // 超时兜底（5 秒）
      setTimeout(() => resolve(echoInstance), 5000)
    } catch (e) {
      reject(e)
    }
  }).finally(() => {
    connecting = null
  })

  return connecting
}

export function getEcho() {
  return echoInstance
}

export function disconnectEcho() {
  if (echoInstance) {
    echoInstance.disconnect()
    echoInstance = null
  }
}

/**
 * 订阅会话消息（封装常用 use case）
 */
export async function subscribeConversation(conversationId, onMessage) {
  const echo = await connectEcho()
  const channel = echo.private(`im.conversation.${conversationId}`)
  channel.listen('.ImMessageReceived', (e) => {
    try { onMessage(e) } catch (err) { console.error(err) }
  })
  return () => {
    echo.leave(`im.conversation.${conversationId}`)
  }
}
