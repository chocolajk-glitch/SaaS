# LaunchKit - AI 营销文案 SaaS

> AI 营销文案 SaaS 工作台。Next.js 14 + Supabase + Stripe + LLM。

## 功能概览

- ✅ 邮箱/密码注册登录(Supabase Auth)
- ✅ AI 文案生成(MiniMax API)
- ✅ 生成历史(Supabase 存储)
- ✅ Stripe 订阅支付(测试模式)
- ✅ Free 套餐每日 3 次 / Pro 套餐无限
- ✅ 后台管理(用户/生成/订阅 3 Tab)
- ✅ 路由保护 + 管理员鉴权

## 技术栈

- **Next.js 14** App Router
- **TypeScript** + **Tailwind CSS** + **Lucide React**
- **Supabase**(Auth + Postgres)
- **Stripe**(支付 + Customer Portal)
- **MiniMax**(LLM 文案生成)

## 本地启动

```bash
# 1. 安装依赖
npm install

# 2. 复制环境变量模板并填好
cp .env.local.example .env.local
# 然后编辑 .env.local,填入 Supabase / LLM / Stripe 的 9 个 key

# 3. 在 Supabase 后台跑 3 个 SQL 文件(顺序):
#    - supabase/schema.sql              (profiles 表)
#    - supabase/generations-schema.sql  (generations 表)
#    - supabase/subscriptions-schema.sql(subscriptions 表)

# 4. 创建测试用户
node scripts/seed.mjs

# 5. 启动 dev server
npm run dev

# 6. 浏览器打开 http://localhost:3000
```

### 本地 Stripe webhook 转发(可选,需要测试支付时)

```bash
# 装 Stripe CLI(只 1 次)
# Windows: scoop install stripe
# 或从 https://github.com/stripe/stripe-cli/releases 下载到 tools/

stripe login
stripe listen --forward-to localhost:3000/api/stripe-webhook
# 把输出的 whsec_xxx 填到 .env.local 的 STRIPE_WEBHOOK_SECRET
```

### 测试账号(密码统一 `Test123456!`)

| 邮箱 | 角色 | 套餐 |
|---|---|---|
| alice@startup.io | admin | pro |
| bob@studio.co | user | team |
| carol@indie.dev | user | free |
| frank@demo.cn | user | free |

---

## 🚀 部署到 Vercel(免费)

### 步骤 1:把代码推到 GitHub

```bash
# 第一次需要的话
git init
git add .
git commit -m "feat: LaunchKit v1"

# 在 GitHub 创建空 repo,然后:
git remote add origin https://github.com/你的用户名/launchkit.git
git push -u origin main
```

### 步骤 2:Vercel 部署

1. 访问 https://vercel.com,用 GitHub 登录
2. 点 **Add New Project** → 选刚 push 的仓库
3. 框架选 Next.js(Vercel 自动检测),其它不用改
4. 在 **Environment Variables** 区,填 10 个变量(见下表)
5. 点 **Deploy** → 2-3 分钟构建完成
6. 部署成功后会得到一个 `https://launchkit-xxx.vercel.app` 域名

### 步骤 3:配置 Vercel 的环境变量(10 个)

| 变量名 | 本地值 | Vercel 值(部署后改) |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://你的-app.vercel.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://doklsthwkjnsnhoxsmtq.supabase.co` | 同本地 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_...` | 同本地 |
| `SUPABASE_SERVICE_ROLE_KEY` | `sb_secret_...` | 同本地 |
| `LLM_API_URL` | `https://api.minimaxi.com/v1` | 同本地 |
| `LLM_API_KEY` | `sk-cp-...` | 同本地 |
| `LLM_MODEL` | `MiniMax-M2.7` | 同本地 |
| `STRIPE_SECRET_KEY` | `sk_test_...` | 同本地(继续用 test 模式) |
| `STRIPE_PRICE_ID_PRO` | `price_...` | 同本地 |
| `STRIPE_WEBHOOK_SECRET` | `whsec_xxx`(本地 CLI 给的) | **换新的**(下面配 Stripe 时给) |

### 步骤 4:Supabase 鉴权回调 URL

去 Supabase Dashboard → Authentication → URL Configuration:

- **Site URL**:改成 `https://你的-app.vercel.app`
- **Redirect URLs**:加一行 `https://你的-app.vercel.app/**`

### 步骤 5:Stripe 生产 webhook

1. 去 https://dashboard.stripe.com/test/webhooks
2. 点 **Add endpoint**
3. 填:
   - **Endpoint URL**: `https://你的-app.vercel.app/api/stripe-webhook`
   - **Listen for**: 选 `Events on your account`
   - **Events**: 勾选 `checkout.session.completed`、`customer.subscription.*`
4. 保存后,**复制 Signing secret**(以 `whsec_` 开头)
5. 去 Vercel 项目 → Settings → Environment Variables
6. 把 `STRIPE_WEBHOOK_SECRET` 改成新值(覆盖旧的本地 CLI 那个)
7. 点 Redeploy(让 Vercel 用新 env 重新构建)

### 步骤 6:启用 Stripe Customer Portal(管理订阅用)

1. 去 https://dashboard.stripe.com/test/settings/billing/portal
2. 点 **Save changes**(激活)

### 步骤 7:验证

访问 `https://你的-app.vercel.app`,跑完整流程:

- [ ] 访问首页
- [ ] 注册新账号 → 应能收到 Supabase 验证邮件(若开了)
- [ ] 登录 → 跳转 `/dashboard`
- [ ] 生成一条文案 → 写入数据库
- [ ] 访问 `/history` → 看到记录
- [ ] 访问 `/billing` → 升级支付
- [ ] 升级成功后 → 资料变 PRO
- [ ] 登录 admin → 访问 `/admin` → 看到 3 个 Tab 数据

---

## 目录结构

```
Saas/
├── app/
│   ├── (www)/                  # 官网前台路由组
│   ├── (app)/                  # 用户工作台路由组
│   ├── (auth)/                 # 登录注册(独立 layout)
│   ├── (admin)/                # 后台管理台路由组
│   ├── api/                    # 后端接口
│   │   ├── generate/           # AI 生成
│   │   ├── checkout/           # 创建 Stripe Checkout
│   │   ├── billing-portal/     # Stripe Customer Portal
│   │   └── stripe-webhook/      # Stripe 回调
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                     # 通用 UI(Button, Card, Badge, Input, Avatar, Tabs)
│   ├── www/                    # 官网专用
│   ├── app/                    # 工作台专用
│   └── admin/                  # 后台专用
├── lib/
│   ├── supabase/               # Supabase 客户端(server / client / admin / middleware)
│   ├── stripe.ts               # Stripe 客户端
│   ├── llm.ts                  # LLM 客户端
│   ├── quota.ts                # 配额检查
│   └── utils.ts                # cn() / formatDate()
├── supabase/                   # SQL 脚本
│   ├── schema.sql              # profiles 表
│   ├── generations-schema.sql  # generations 表
│   └── subscriptions-schema.sql# subscriptions 表
├── scripts/                    # Node 脚本
│   ├── seed.mjs                # 创建测试用户
│   └── ...
├── middleware.ts               # 路由保护
├── next.config.mjs
├── tailwind.config.ts
└── package.json
```

## 路由表

| 入口 | 路径 | 说明 |
|---|---|---|
| **官网** | `/` | 首页 |
|  | `/pricing` | 定价 |
|  | `/faq` | FAQ |
| **用户** | `/login` `/register` | 鉴权 |
|  | `/dashboard` | AI 文案生成 |
|  | `/history` | 历史记录 |
|  | `/billing` | 套餐与支付 |
| **后台** | `/admin` | 3 Tab 管理 |

**路由保护规则**:
- 未登录访问 `/dashboard` `/history` `/billing` `/admin` → 跳 `/login?next=...`
- 非 admin 访问 `/admin/*` → 跳 `/dashboard`

## 环境变量清单(9 个)

详见 `.env.local.example`。

## 常见问题

**Q: 本地能跑但生产报 500?**
A: 99% 是环境变量没填全。Vercel Dashboard → Settings → Environment Variables 核对 9 个。

**Q: 支付成功但用户没升级?**
A: Stripe webhook 没配好。回 Vercel 项目,看 logs;回 Stripe Dashboard 看 webhook 事件是否 200。

**Q: 登录后跳到首页不像 dashboard?**
A: Supabase Site URL 没加 Vercel 域名。回 Supabase → Authentication → URL Configuration 加 `https://你的-app.vercel.app/**`。

**Q: 想真上线收钱(从 test 切到 live)?**
A: (1) Stripe Dashboard 切到 Live 模式 (2) 重新拿 `sk_live_` 开头的 API key (3) Stripe webhook 也重新建 (4) ⚠️ **第一次部署千万别用 live,先用 test 模式**。
