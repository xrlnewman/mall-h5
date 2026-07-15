# Mall H5 生产部署指南

面向运维同学。从 `npm run build` 到对外可访问，照着走能直接上。

---

## 一、域名规划建议

C 端 H5 是消费者直接打开的地址，**强烈建议独立子域名**，方便后续上 CDN 全站加速、独立日志、独立证书：

### 方案 A：独立子域名（推荐）

```
m.example.com           → mall-h5 C 端 H5
api.example.com         → mall-system 后端
admin.example.com       → mall-admin 后台
```

优点：
- 各自独立 SSL / CDN / 日志
- 微信小程序 / 公众号配置域名清晰
- 主域留给企业官网

### 方案 B：主域 + 路径

```
example.com/            → 官网 / mall-h5
example.com/api         → mall-system
example.com/admin       → mall-admin
```

优点：单证书够用。缺点：路径前缀对 Vue Router 不友好（要改 `base`）。

> 本文按方案 A 写。

---

## 二、构建产物

本地或 CI 跑：

```bash
cd mall-h5

# 1. 配置生产环境变量
cat > .env.production <<EOF
VITE_API_BASE=https://api.example.com
VITE_REVERB_APP_KEY=mall-app-key-prod
VITE_REVERB_HOST=api.example.com
VITE_REVERB_PORT=443
VITE_REVERB_SCHEME=https
EOF

# 2. 构建
npm ci                  # 比 npm install 更严格、更快
npm run build           # 产物在 dist/

# 3. 看下产物大小
du -sh dist/            # 一般 2~5 MB
ls dist/                # index.html / assets/ / manifest.json / sw.js / offline.html
```

`dist/` 整个目录扔到服务器就行，**不需要在服务器跑任何 node 进程**。

### 上传到服务器

```bash
# 本地 → 服务器
rsync -avz --delete dist/ root@8.137.188.251:/www/wwwroot/mall-h5/

# 或先 scp 到服务器再原地解压（CI 出 tar.gz 包的话）
scp mall-h5-v0.6.0.tar.gz root@8.137.188.251:/tmp/
ssh root@8.137.188.251 "
  cd /www/wwwroot && \
  tar -xzf /tmp/mall-h5-v0.6.0.tar.gz -C mall-h5 --strip-components=1 && \
  chown -R www:www mall-h5
"
```

---

## 三、Nginx 站点配置

宝塔 → 网站 → 添加站点 → `m.example.com` → 根目录 `/www/wwwroot/mall-h5` → 不要选 PHP（纯静态）。

然后改配置文件：

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name m.example.com;

    root /www/wwwroot/mall-h5;
    index index.html;
    charset utf-8;

    # SSL（步骤六申请后填）
    ssl_certificate     /www/server/panel/vhost/cert/m.example.com/fullchain.pem;
    ssl_certificate_key /www/server/panel/vhost/cert/m.example.com/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_ciphers         HIGH:!aNULL:!MD5;

    # HTTP 强跳 HTTPS
    if ($scheme = http) { return 301 https://$server_name$request_uri; }

    # HSTS 安全头（半年）
    add_header Strict-Transport-Security "max-age=15552000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Gzip
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/javascript application/javascript application/json application/xml image/svg+xml;

    # ========== 缓存策略 ==========

    # 1. 带 hash 的静态资源（assets/index-abc123.js）—— 长期强缓存
    location /assets/ {
        expires 1y;
        access_log off;
        add_header Cache-Control "public, immutable, max-age=31536000";
    }

    # 2. 普通静态（图片 / 字体）—— 一周
    location ~* \.(?:ico|gif|jpe?g|png|webp|svg|woff2?|ttf|eot)$ {
        expires 7d;
        access_log off;
        add_header Cache-Control "public, max-age=604800";
    }

    # 3. Service Worker —— 绝不缓存（必须每次拿最新）
    location = /sw.js {
        add_header Cache-Control "no-store, no-cache, must-revalidate";
        expires off;
    }

    # 4. manifest 和 offline 兜底页 —— 短缓存
    location = /manifest.json { expires 1h; add_header Cache-Control "public, max-age=3600"; }
    location = /offline.html  { expires 1h; add_header Cache-Control "public, max-age=3600"; }

    # 5. index.html —— 不缓存（关键，否则新版上不去）
    location = /index.html {
        add_header Cache-Control "no-store, no-cache, must-revalidate";
        expires off;
    }

    # ========== 路由反代 ==========

    # 反代后端 API（如果不想跨域，用同站反代）
    location /api/ {
        proxy_pass         https://api.example.com/api/;
        proxy_http_version 1.1;
        proxy_set_header   Host              api.example.com;
        proxy_set_header   X-Real-IP         $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
        client_max_body_size 100M;
    }

    # 反代 Reverb WebSocket
    location /app/ {
        proxy_pass         https://api.example.com/app/;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade           $http_upgrade;
        proxy_set_header   Connection        "upgrade";
        proxy_set_header   Host              api.example.com;
        proxy_set_header   X-Real-IP         $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_read_timeout 86400s;       # 24 小时长连接
        proxy_send_timeout 86400s;
    }

    # ========== Vue Router history 模式 ==========
    # 所有路径都回 index.html，由 Vue Router 解析
    location / {
        try_files $uri $uri/ /index.html;
    }

    error_log  /www/wwwlogs/mall-h5.error.log;
    access_log /www/wwwlogs/mall-h5.access.log;
}
```

> **同站反代 vs 跨域**：H5 与后端不同域时，浏览器会发 CORS 预检（OPTIONS）。如果后端 CORS 已正确开（mall-system 默认已开），可以让 H5 直接请求 `https://api.example.com`，不用反代 `/api`。但**微信小程序内嵌 H5** 强烈建议同域，避免跨域被微信卡。

改完测试：

```bash
nginx -t && nginx -s reload
```

---

## 四、HTTPS 证书

```bash
# Let's Encrypt（webroot 模式，不影响线上）
certbot certonly --webroot \
  -w /www/wwwroot/mall-h5 \
  -d m.example.com \
  --email ops@example.com --agree-tos -n

# 证书在 /etc/letsencrypt/live/m.example.com/
# 改 nginx 配置 ssl_certificate / ssl_certificate_key 指过去
# 或宝塔 → 网站 → SSL → Let's Encrypt 一键申请（推荐）
```

证书 90 天自动续：

```bash
systemctl list-timers | grep certbot   # 看 certbot.timer 在不在
```

---

## 五、浏览器缓存策略详解

| 类型 | 路径 | 缓存策略 | 原因 |
|---|---|---|---|
| 带 hash 资源 | `/assets/*.js` `/assets/*.css` | 1 年 immutable | Vite 自动加 hash，文件名变了浏览器自然换 |
| 图片 / 字体 | `*.png *.webp *.woff2` | 7 天 | 不变的素材 |
| `index.html` | `/` `/index.html` | **不缓存** | 新版 hash 引用全在它里面，必须每次拿最新 |
| `sw.js` | `/sw.js` | **不缓存** | Service Worker 不更新版本永远卡死 |
| `manifest.json` | | 1 小时 | 不算关键，1 小时刷新够 |

**踩坑提醒**：

- 一定不能让 `index.html` 被缓存，否则发新版后老用户拿不到。
- Service Worker 自身一定不能缓存自己，否则你以后再也别想推新版了。
- 如果用了 CDN，CDN 层也要按上面规则配。

---

## 六、PWA 注意事项

`public/manifest.json` 和 `public/sw.js` 是 PWA 的核心，部署时几个坑：

1. **必须 HTTPS**：PWA 不在 HTTPS 下不工作（localhost 例外）
2. **sw.js 必须在站点根目录**：浏览器只允许 SW 控制不超过自己作用域的页面，放 `/assets/sw.js` 就只能管 `/assets/*`
3. **manifest 图标尺寸要齐**：iOS / Android / Windows 各要不同尺寸，已生成 8 种（72 / 96 / 128 / 144 / 152 / 192 / 384 / 512）放 `public/icons/`
4. **更新策略**：sw.js 改了之后浏览器要刷新两次才生效——一次拿新 sw.js，下次访问才用新版本。生产可以在 sw.js 里检测到新版本时直接 `skipWaiting()` 立即更新

### 验证 PWA 是否生效

打开 Chrome DevTools → Application → Manifest（看 manifest 是否解析正常）和 Service Workers（看 sw 是否 activated）。Lighthouse 跑一遍 PWA 评分应 ≥ 80。

### 微信内置浏览器特例

微信不支持装 PWA 到桌面，但 manifest 和 SW 不影响，不用单独处理。微信里如果要 OAuth 登录，记得在公众号后台「网页授权域名」加 `m.example.com`。

---

## 七、CDN 接入（可选但强烈推荐）

阿里云 / 腾讯云 CDN 直接回源 `m.example.com`（或回源 OSS Bucket 也行），CNAME 解析过去。配置：

- 强制 HTTPS（CDN 提供免费证书）
- 缓存规则同上面 Nginx
- gzip / brotli 压缩
- 边缘节点全球覆盖（如做海外）

C 端用户大部分时间走 CDN，源站压力小 90%。

---

## 八、发版流程

```bash
# 本地
cd mall-h5
git pull
npm ci
npm run build

# 上传
rsync -avz --delete dist/ root@8.137.188.251:/www/wwwroot/mall-h5/

# 服务器
ssh root@8.137.188.251 "chown -R www:www /www/wwwroot/mall-h5"

# CDN 刷新（如有）
# 阿里云 CDN → 刷新预热 → 提交 https://m.example.com/index.html
# /assets/* 因为 hash 不同不用刷
```

> 因为 `index.html` 不缓存 + `assets/` 带 hash 长缓存，部署是**原子**的——用户拿到新 index.html 就引用新 assets。

---

## 九、回滚

```bash
# CI 上发包时打包成 mall-h5-v0.6.0.tar.gz 留在 /www/release/
# 回滚就是把旧版包重新解压
ssh root@8.137.188.251 "
  cd /www/release && \
  ls -lt mall-h5-*.tar.gz | head -5
"

# 选一个旧版本（比如 v0.5.0）
ssh root@8.137.188.251 "
  rm -rf /www/wwwroot/mall-h5/* && \
  tar -xzf /www/release/mall-h5-v0.5.0.tar.gz -C /www/wwwroot/mall-h5 --strip-components=1 && \
  chown -R www:www /www/wwwroot/mall-h5
"

# CDN 刷新 /index.html
```

---

## 十、上线检查清单

- [ ] `.env.production` 里 `VITE_API_BASE` 是 **HTTPS** 后端域名
- [ ] `.env.production` 里 `VITE_REVERB_*` 全填且 SCHEME=https / PORT=443
- [ ] `npm run build` 跑过且 `dist/` 完整（index.html / assets/ / manifest.json / sw.js / offline.html）
- [ ] Nginx 配置 `try_files` 指向 index.html（否则刷新页面 404）
- [ ] HTTPS 证书有效 + 自动续期
- [ ] `index.html` 和 `sw.js` 不缓存（curl 看 response 头 `Cache-Control`）
- [ ] `/assets/*` 长缓存
- [ ] `/api` 反代到后端 OK（浏览器请求接口能通）
- [ ] `/app/` 反代到 Reverb OK（聊天页 WebSocket 连接 wss://m.example.com/app/...）
- [ ] PWA 装到桌面能打开（手机浏览器菜单 → 添加到主屏幕）
- [ ] 离线断网时显示 `offline.html`
- [ ] 微信里能打开（如要 OAuth：公众号后台「网页授权域名」加了）
- [ ] 小程序里的 webview 域名白名单加了（如果走小程序内嵌 H5）
- [ ] Lighthouse PWA 评分 ≥ 80
- [ ] 关键路径冒烟：注册 → 浏览 → 加购 → 下单 → 微信支付 1 分钱 → 看订单 → 点客服收消息

---

## 十一、故障排查

| 现象 | 原因 |
|---|---|
| 刷新页面 404 | Nginx `try_files` 没配，加 `try_files $uri $uri/ /index.html` |
| 发了新版用户还是老的 | `index.html` 被缓存了，看响应头是不是 `no-store` |
| Service Worker 卡死老版本 | 浏览器 DevTools → Application → Service Workers → Unregister；以后部署在 sw.js 里加 `skipWaiting()` |
| 接口跨域报 CORS | 走方案 A 但没反代 `/api`；要么走反代，要么后端 CORS 加 `Access-Control-Allow-Origin: https://m.example.com` |
| WebSocket 连不上 | Nginx `/app/` 反代配置：`proxy_http_version 1.1` 和 `Upgrade $http_upgrade` 缺一不可；防火墙 443 开 |
| 微信内 OAuth 登录失败 | 公众号后台「网页授权域名」没加 `m.example.com`（注意只写域名不带协议） |
| 图片加载慢 | 走 CDN；商品图改用 OSS + 图片处理参数压缩（`?x-oss-process=image/resize,w_750`） |
| PWA 装不上 | 必须 HTTPS + manifest 完整 + sw.js 可访问 + start_url 200 |

---

部署完整测一遍上面冒烟用例，全过就行。
