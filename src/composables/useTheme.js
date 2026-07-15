import { ref, watch, onMounted } from 'vue'

/**
 * 暗黑主题 composable
 *
 * 用法：
 *   const { theme, isDark, toggleTheme, setTheme } = useTheme()
 *
 * 行为：
 *   - 默认跟随系统（prefers-color-scheme）
 *   - 手动切换后存 localStorage，不再跟随
 *   - 切换时更新 <html data-theme="dark|light">
 */
const STORAGE_KEY = 'mall-theme'
const theme = ref('light')

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t)
  // Vant 4 主题切换
  if (t === 'dark') {
    document.documentElement.style.colorScheme = 'dark'
  } else {
    document.documentElement.style.colorScheme = 'light'
  }
}

function detectInitial() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  onMounted(() => {
    theme.value = detectInitial()
    applyTheme(theme.value)
    // 监听系统主题变化（只在 localStorage 没有手动设置时跟随）
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        theme.value = e.matches ? 'dark' : 'light'
      }
    })
  })

  watch(theme, (v) => applyTheme(v))

  return {
    theme,
    isDark: () => theme.value === 'dark',
    setTheme: (t) => {
      theme.value = t
      localStorage.setItem(STORAGE_KEY, t)
    },
    toggleTheme: () => {
      const next = theme.value === 'dark' ? 'light' : 'dark'
      theme.value = next
      localStorage.setItem(STORAGE_KEY, next)
    },
    followSystem: () => {
      localStorage.removeItem(STORAGE_KEY)
      theme.value = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    },
  }
}
