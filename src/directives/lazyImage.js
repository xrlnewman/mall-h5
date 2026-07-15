/**
 * 图片懒加载指令
 *
 * 用法：
 *   <img v-lazy="src" />
 *   <img v-lazy="{ src, placeholder: '/img/loading.png', error: '/img/error.png' }" />
 *
 * 注册：app.directive('lazy', lazyImage)
 *
 * 原理：IntersectionObserver 监听进入视口才加载，节省流量
 */

const DEFAULT_PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDAgMjAwIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjwvc3ZnPg=='
const DEFAULT_ERROR = DEFAULT_PLACEHOLDER

let observer = null

function getObserver() {
  if (observer) return observer
  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const el = entry.target
      const src = el.dataset.lazySrc
      const error = el.dataset.lazyError
      if (!src) return

      const img = new Image()
      img.onload = () => {
        el.src = src
        el.classList.add('lazy-loaded')
      }
      img.onerror = () => {
        el.src = error || DEFAULT_ERROR
        el.classList.add('lazy-error')
      }
      img.src = src

      observer.unobserve(el)
    })
  }, { rootMargin: '50px', threshold: 0.01 })
  return observer
}

export const lazyImage = {
  mounted(el, binding) {
    const cfg = typeof binding.value === 'string'
      ? { src: binding.value }
      : binding.value || {}

    el.src = cfg.placeholder || DEFAULT_PLACEHOLDER
    el.dataset.lazySrc = cfg.src
    el.dataset.lazyError = cfg.error || DEFAULT_ERROR
    el.classList.add('lazy-loading')

    getObserver().observe(el)
  },
  updated(el, binding) {
    const newSrc = typeof binding.value === 'string' ? binding.value : binding.value?.src
    if (newSrc && newSrc !== el.dataset.lazySrc) {
      el.dataset.lazySrc = newSrc
      el.classList.remove('lazy-loaded')
      getObserver().unobserve(el)
      getObserver().observe(el)
    }
  },
  unmounted(el) {
    if (observer) observer.unobserve(el)
  },
}
