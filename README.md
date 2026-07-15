# Mall H5

Mall 商城 C 端 H5 移动端 - **Vue 3.5 + Vite 6 + Vant 4 + Pinia + Laravel Echo**。

对接 [mall-system](https://github.com/xrlnewman/mall-system) 后端 200+ API。

> **生产部署看这里**：[`docs/DEPLOY.md`](./docs/DEPLOY.md)

---

## 一、项目简介

C 端用户侧的移动端商城页面，运行在微信内置浏览器 / 移动端浏览器 / PWA 三种环境。覆盖全套商城业务：浏览、下单、支付、订单、退款、客服 IM、营销活动、会员、分销、钱包。

- 35+ 个完整业务页面
- PWA（manifest + Service Worker + 离线兜底）
- 暗黑主题 + 3 语言 i18n（zh-CN / zh-TW / en-US）
- 实时 WebSocket 客服聊天（Laravel Echo + Reverb，失败降级 5 秒轮询）
- 接口幂等 + 401 自动跳登录 + 全局错误处理

---

## 二、三仓库生态

| 仓库 | 角色 |
|---|---|
| [mall-system](https://github.com/xrlnewman/mall-system) | 后端 API（Laravel 12 + Reverb） |
| **mall-h5**（本仓库） | C 端 H5 移动端 |
| [mall-admin](https://github.com/xrlnewman/mall-admin) | 平台 + 商户后台 |

---

## 三、技术栈

| 类别 | 技术 | 版本 |
|---|---|---|
| 框架 | Vue | 3.5 |
| 构建 | Vite | 6.0 |
| UI | Vant | 4.9（移动端） |
| 状态 | Pinia | 2.2 |
| 路由 | Vue Router | 4.4 |
| HTTP | axios | 1.7 |
| 国际化 | vue-i18n | 9.14 |
| WebSocket | laravel-echo + pusher-js | 1.16 / 8.4 |
| PWA | manifest.json + sw.js | 原生 |

---

## 四、已升级页面清单（35+ 个）

### 登录注册（1）
- Login.vue（验证码 / 密码 / 微信小程序 / 公众号 OAuth / 邀请码）

### 首页与浏览（6）
- Home.vue（轮播 / 金刚位 / 秒杀 / 拼团 / 推荐，BFF 1 次拿全部）
- Category.vue（一二级分类）
- Search.vue（历史 / 热搜 / 结果）
- ProductList.vue（筛选 + 排序）
- ProductDetail.vue（SKU 选择器 / 评价摘要 / 推荐）
- Shop.vue（商户主页 / 商户内分类 / 关注）

### 购物车 + 下单（3）
- Cart.vue（按商户分组 / 单选全选 / 运费试算）
- Checkout.vue（地址 / 券 / 余额 / 积分 / 备注 / 跨商户拆单）
- Pay.vue（微信 / 支付宝 / 余额 / 倒计时 30 分钟）

### 订单（2）
- OrderList.vue（7 状态 Tab）
- OrderDetail.vue（商品 / 物流时间线 / 操作按钮）

### 营销活动（10）
- GroupBuyList.vue / GroupBuyDetail.vue
- Seckill.vue / SeckillDetail.vue（Ticket 轮询 + 进度条）
- BargainList.vue / BargainDetail.vue（助力分享）
- SignIn.vue（签到 + 11 任务）
- Lottery.vue（转盘 CSS 动画）
- PointsMall.vue
- CouponCenter.vue + Coupons.vue

### 会员 + 分销（3）
- MemberCenter.vue（V1-V6 进度条）
- Distributor.vue（佣金 + 提现）
- MyInvitations.vue

### 钱包（2）
- Wallet.vue
- Recharge.vue（6 档预设 + 200 送 5%）

### 收货地址（2）
- AddressList.vue / AddressEdit.vue（4 级 regions 联动）

### 我的（4）
- Profile.vue
- Favorites.vue / Footprints.vue / Messages.vue

### 售后 / 发票（4）
- RefundList.vue / RefundApply.vue
- Reviews.vue（5 星 + 9 图）
- InvoiceApply.vue

### 客服（1）
- ImChat.vue（WebSocket 实时 + 5 秒降级轮询）

---

## 五、快速开始

```bash
git clone https://github.com/xrlnewman/mall-h5.git
cd mall-h5
npm install

cp .env.example .env
# 改 .env 里的 VITE_API_BASE 指向后端

npm run dev       # http://localhost:5173
npm run build     # 产物在 dist/
npm run preview   # 本地预览构建产物
```

---

## 六、开发指南

### 加新页面

```
1. src/views/Xxx.vue 新建
2. src/router/index.js 加路由
3. 接口走 src/api/index.js 或 v2.js
4. 状态走 stores/
```

### 接口约定

- 所有接口走 `src/utils/request.js`，已封装：
  - 自动加 `Authorization: Bearer <token>`
  - 写操作自动加 `X-Idempotency-Key`（UUID）
  - 401 自动跳 Login + redirect 回填
  - 全局错误 toast
  - 422 字段错误自动提取首条
- 后端域名取自 `import.meta.env.VITE_API_BASE`

### WebSocket 客服

`src/utils/echo.js` 已封装：

```js
import echo from '@/utils/echo'

// 进入聊天页订阅
echo.private(`im.${userId}`)
  .listen('.message.created', (e) => { /* ... */ })

// 退出时解绑
echo.leave(`im.${userId}`)
```

失败自动降级 5 秒轮询 `/api/mall/im/messages`，UI 显示「轮询模式」状态。

### PWA

`public/manifest.json` + `public/sw.js` + `public/offline.html` 已就位。`main.js` 注册 SW：

```js
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
}
```

SW 用 3 策略：
- Cache First：图片 / 静态资源
- Stale-While-Revalidate：API GET
- Network First：API POST / PUT / DELETE

### i18n

`src/i18n/locales/{zh-CN,zh-TW,en-US}.js`。新增词条三个文件一起加，切换：`useI18n().locale.value = 'en-US'`。

### 暗黑主题

`src/composables/useTheme.js` 跟随系统默认 + 手动切换 + localStorage 持久化。CSS 用 `:root.dark` 选择器。

---

## 七、环境变量

`.env.example`：

```env
# 后端 API 地址（dev 走 vite proxy，build 后由 Nginx 反代）
VITE_API_BASE=http://localhost:8000

# Reverb WebSocket（HOST 不带协议头和端口，纯 hostname）
VITE_REVERB_APP_KEY=mall-app-key
VITE_REVERB_HOST=localhost
VITE_REVERB_PORT=8080
VITE_REVERB_SCHEME=http
```

**生产**改成：

```env
VITE_API_BASE=https://api.example.com
VITE_REVERB_APP_KEY=mall-app-key-prod
VITE_REVERB_HOST=api.example.com
VITE_REVERB_PORT=443
VITE_REVERB_SCHEME=https
```

> Vite 的 `VITE_*` 变量在 `npm run build` 时编译进产物，**每次改完都要重新 build**。

---

## 八、项目结构

```
src/
├── api/
│   ├── index.js              # v1 API（14 分类 53 接口）
│   └── v2.js                 # v2 API（拼团/秒杀/砍价/会员/分销/IM）
├── utils/
│   ├── request.js            # axios 封装 + 拦截器 + 幂等
│   └── echo.js               # Laravel Echo 客户端
├── i18n/
│   └── locales/{zh-CN,zh-TW,en-US}.js
├── composables/
│   └── useTheme.js
├── directives/
│   └── lazyImage.js          # 图片懒加载
├── stores/
│   ├── user.js
│   └── cart.js
├── router/index.js           # 35+ 路由
├── components/
│   ├── TabBar.vue
│   ├── ProductCard.vue
│   └── Skeleton.vue          # 5 种骨架屏
├── views/                    # 35 个完整页面
└── main.js
public/
├── manifest.json             # PWA 配置 + 8 种尺寸图标 + 快捷方式
├── sw.js                     # Service Worker
└── offline.html              # 离线兜底
```

---

## 九、版本历史

| 版本 | 更新 |
|---|---|
| v0.1.0 | 24 页面 + 53 接口封装 + 拦截器 + Pinia + 路由 |
| v0.2.0 | api/v2.js 接通 v0.3 后端（拼团/秒杀/砍价/会员/分销/发票/IM） |
| v0.3.0 | PWA + i18n 3 语种 + 暗黑主题 + 骨架屏 + 图片懒加载 + 工程化 |
| v0.4.0 | Seckill / SeckillDetail / GroupBuyDetail / BargainDetail 4 页 |
| v0.5.0 | 11 完整页面（GroupBuyList / BargainList / SignIn / Lottery / MemberCenter / Distributor / Recharge / InvoiceApply / ImChat / PointsMall / MyInvitations） |
| **v0.6.0** | 修 P0 bug + Echo 客户端 + ImChat WebSocket 改造 + 降级轮询 |

---

## License

MIT © [xrlnewman](https://github.com/xrlnewman)。详见 [`LICENSE`](./LICENSE)。
