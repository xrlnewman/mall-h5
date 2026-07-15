/**
 * Mall H5 Service Worker
 *
 * 策略：
 *   - 静态资源（js/css/字体/图标）  → Cache First
 *   - 商品图片                    → Stale While Revalidate
 *   - HTML / API                  → Network First with offline fallback
 *
 * 注册：main.js 中 navigator.serviceWorker.register('/sw.js')
 */

const CACHE_NAME = 'mall-h5-v1';
const STATIC_CACHE = 'mall-static-v1';
const IMAGE_CACHE = 'mall-images-v1';
const RUNTIME_CACHE = 'mall-runtime-v1';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/offline.html',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(STATIC_CACHE).then((c) => c.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => ![STATIC_CACHE, IMAGE_CACHE, RUNTIME_CACHE].includes(k)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);

  // 跳过非 GET
  if (request.method !== 'GET') return;
  // 跳过 chrome 扩展等
  if (!url.protocol.startsWith('http')) return;

  // 图片：Stale While Revalidate
  if (request.destination === 'image' || /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(url.pathname)) {
    e.respondWith(staleWhileRevalidate(request, IMAGE_CACHE));
    return;
  }

  // 静态资源：Cache First
  if (/\.(js|css|woff2?|ttf|otf)$/i.test(url.pathname)) {
    e.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // API：Network First
  if (url.pathname.startsWith('/api/')) {
    e.respondWith(networkFirst(request, RUNTIME_CACHE));
    return;
  }

  // HTML：Network First w/ offline fallback
  if (request.mode === 'navigate') {
    e.respondWith(
      fetch(request).catch(() => caches.match('/offline.html').then((r) => r || new Response('Offline', { status: 503 })))
    );
    return;
  }
});

async function cacheFirst(req, cache) {
  const cached = await caches.match(req);
  if (cached) return cached;
  const resp = await fetch(req);
  if (resp.ok) (await caches.open(cache)).put(req, resp.clone());
  return resp;
}

async function networkFirst(req, cache) {
  try {
    const resp = await fetch(req);
    if (resp.ok) (await caches.open(cache)).put(req, resp.clone());
    return resp;
  } catch {
    const cached = await caches.match(req);
    return cached || new Response(JSON.stringify({ code: 503, message: '网络不可用' }), {
      status: 503, headers: { 'Content-Type': 'application/json' },
    });
  }
}

async function staleWhileRevalidate(req, cache) {
  const cached = await caches.match(req);
  const networkPromise = fetch(req).then((resp) => {
    if (resp.ok) caches.open(cache).then((c) => c.put(req, resp.clone()));
    return resp;
  }).catch(() => cached);
  return cached || networkPromise;
}

// 后台同步：把离线时的操作（如加入购物车）排队，回到在线时重放
self.addEventListener('sync', (e) => {
  if (e.tag === 'sync-cart') e.waitUntil(syncOfflineCart());
});

async function syncOfflineCart() {
  // 用 IndexedDB 存的离线操作回放（略）
}

// 推送通知
self.addEventListener('push', (e) => {
  const data = e.data?.json() ?? { title: '消息', body: '您有一条新消息' };
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body, icon: '/icons/icon-192.png', badge: '/icons/badge.png',
      data: { url: data.url || '/' },
    })
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data?.url || '/'));
});
