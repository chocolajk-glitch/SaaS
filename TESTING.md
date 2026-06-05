# 验证清单:Supabase 登录接入

## 前置条件

- [ ] `node scripts/seed.mjs` 跑过,4 个测试用户都在数据库
- [ ] `node scripts/test-trigger.mjs` 跑过(可选,但建议)

## 测试 1:未登录访问受保护页 → 自动跳登录

1. 打开浏览器(无痕模式,确保没 cookie)
2. 访问 `http://localhost:3000/dashboard`
3. **预期**:地址栏变成 `http://localhost:3000/login?next=/dashboard`,看到登录页
4. 再访问 `http://localhost:3000/billing` 和 `http://localhost:3000/history`
5. **预期**:同样跳到登录页

## 测试 2:登录成功 → 跳到 /dashboard

1. 访问 `http://localhost:3000/login`
2. 填 `alice@startup.io` / `Test123456!`
3. 点 "登录"
4. **预期**:
   - 跳到 `http://localhost:3000/dashboard`
   - 左侧 Sidebar 底部显示: **AL** 头像 + "Alice Chen" + "alice@startup.io"
   - Sidebar 套餐卡显示: **PRO** + "无限生成" + "感谢支持"
   - 顶部 Topbar 显示: **AL** + Alice Chen + PRO 徽章 + alice@startup.io

## 测试 3:不同套餐显示不同

1. 退出登录(点 Sidebar 底部的 "退出登录" 按钮)
2. 用 `bob@studio.co` / `Test123456!` 登录
3. **预期**:Sidebar 套餐卡显示 **TEAM** + "无限生成"
4. 退出,用 `carol@indie.dev` / `Test123456!` 登录
5. **预期**:Sidebar 套餐卡显示 **FREE** + "每日 3 次" + "升级 Pro 解锁无限生成" 链接

## 测试 4:管理员鉴权

1. 用 `bob@studio.co` 登录
2. 手动在地址栏改成 `http://localhost:3000/admin`
3. **预期**:自动跳回 `http://localhost:3000/dashboard`(因为 bob 不是 admin)
4. 退出,用 `alice@startup.io` 登录
5. 再访问 `http://localhost:3000/admin`
6. **预期**:正常进入后台,看到 4 张统计卡 + 渠道分布 + 最新动态

## 测试 5:注册新账号

1. 访问 `http://localhost:3000/register`
2. 填一个新邮箱(比如 `mytest@gmail.com`)+ 名字 + 密码(8+ 位)
3. 勾选同意条款,点 "创建账号"
4. **预期**:
   - 显示绿色提示 "✅ 注册成功!正在跳转..."
   - 1.5 秒后跳到 `/dashboard`
   - Sidebar 显示新用户的名字(从邮箱前缀取)

## 测试 6:注册后 profile 自动建(关键测试)

接测试 5:
1. 在新账号 dashboard 页面,看 Sidebar 应该显示 `FREE` 套餐
2. 如果 Sidebar 显示 `FREE` + 你的名字 → profile 自动建了,触发器 OK
3. 如果 Sidebar 显示 `FREE` 但**名字是邮箱前缀**(说明 profile 没建,name 字段是空的)→ 触发器有问题

## 测试 7:退出登录

1. 在任意 (app) 页面,点 Sidebar 底部 "退出登录"
2. **预期**:跳回 `/login`
3. 手动访问 `http://localhost:3000/dashboard`
4. **预期**:跳回 `/login?next=/dashboard`

## 测试 8:错误密码

1. 访问 `/login`
2. 故意填错密码
3. **预期**:表单上方出现红色错误条 "邮箱或密码错误",不跳转

## 测试 9:已登录访问 /login

1. 登录后,访问 `/login`
2. **预期**:可以正常看到登录页(目前没做"已登录自动跳 dashboard",可作为后续优化)

## 测试账号速查

| 邮箱 | 密码 | 角色 | 套餐 |
|---|---|---|---|
| alice@startup.io | Test123456! | admin | pro |
| bob@studio.co | Test123456! | user | team |
| carol@indie.dev | Test123456! | user | free |
| frank@demo.cn | Test123456! | user | free |
