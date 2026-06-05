/**
 * scripts/seed.mjs
 * ----------------------------------------
 * 在 Supabase 中创建 4 个测试用户(密码统一 Test123456!)
 * 跑法: node scripts/seed.mjs
 *
 * 逻辑:
 *   1. 先在 auth.users 查邮箱是否已存在
 *   2. 不存在 → createUser
 *   3. 存在/不存在 → 都要 update profile 的 user_role / plan
 *   (这样反复跑这个脚本都是安全的,不会因为已存在就漏更新)
 * ----------------------------------------
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) {
    console.error("❌ 找不到 .env.local");
    console.error("   请先在项目根目录创建 .env.local,填入 Supabase 密钥");
    process.exit(1);
  }
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}
loadEnv();

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!URL || !SERVICE_KEY) {
  console.error("❌ 环境变量缺失");
  console.error("   需在 .env.local 配置:");
  console.error("   - NEXT_PUBLIC_SUPABASE_URL");
  console.error("   - SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const TEST_USERS = [
  { email: "alice@startup.io", name: "Alice Chen", user_role: "admin", plan: "pro" },
  { email: "bob@studio.co",    name: "Bob Wang",   user_role: "user",  plan: "team" },
  { email: "carol@indie.dev",  name: "Carol Li",   user_role: "user",  plan: "free" },
  { email: "frank@demo.cn",    name: "Frank Zhao", user_role: "user",  plan: "free" },
];

const PASSWORD = "Test123456!";

async function findUserIdByEmail(email) {
  const { data, error } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (error) return null;
  return data.users.find((u) => u.email === email)?.id || null;
}

async function main() {
  console.log("🚀 开始 seed 测试用户...\n");

  for (const u of TEST_USERS) {
    process.stdout.write(`  → ${u.email.padEnd(20)} ... `);

    let userId = await findUserIdByEmail(u.email);

    if (userId) {
      process.stdout.write("已存在,更新 profile ... ");
    } else {
      const { data, error } = await supabase.auth.admin.createUser({
        email: u.email,
        password: PASSWORD,
        email_confirm: true,
        user_metadata: { name: u.name },
      });
      if (error) {
        console.log(`❌ ${error.message}`);
        continue;
      }
      userId = data.user.id;
    }

    const { error: e2 } = await supabase
      .from("profiles")
      .update({ user_role: u.user_role, plan: u.plan })
      .eq("id", userId);

    if (e2) console.log(`⚠️  ${e2.message}`);
    else console.log(`✅  [${u.user_role} / ${u.plan}]`);
  }

  console.log("\n🎉 Seed 完成!\n");
  console.log("─".repeat(50));
  console.log("测试账号(密码统一): " + PASSWORD);
  console.log("─".repeat(50));
  TEST_USERS.forEach((u) => {
    const isAdmin = u.user_role === "admin" ? " 👑 管理员" : "";
    console.log(`  ${u.email.padEnd(20)}  [${u.plan.padEnd(4)}]${isAdmin}`);
  });
  console.log("\n💡 Alice 是管理员,登录后可以访问 /admin 系列页面\n");
}

main().catch((e) => {
  console.error("❌ 失败:", e);
  process.exit(1);
});
