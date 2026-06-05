/**
 * scripts/test-trigger.mjs
 * ----------------------------------------
 * 创建 1 个新测试用户,看 trigger 是否会自动建 profile
 * 跑法: node scripts/test-trigger.mjs
 * ----------------------------------------
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

const envPath = resolve(process.cwd(), ".env.local");
const content = readFileSync(envPath, "utf8");
const env = {};
for (const line of content.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq < 0) continue;
  env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
}

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const TEST_EMAIL = `trigtest-${Date.now()}@example.com`;

console.log("🚀 测试触发器...\n");
console.log(`  → 创建新用户 ${TEST_EMAIL} ...`);

const { data: createData, error: createError } = await supabase.auth.admin.createUser({
  email: TEST_EMAIL,
  password: "Test123456!",
  email_confirm: true,
  user_metadata: { name: "Trigger Test" },
});

if (createError) {
  console.log(`  ❌ 创建用户失败: ${createError.message}`);
  process.exit(1);
}

console.log(`  ✅ 用户创建成功 (id: ${createData.user.id})`);

// 等待 1.5 秒(让 trigger 有机会跑)
console.log(`  ⏳ 等待 1.5 秒,让 trigger 执行...`);
await new Promise((r) => setTimeout(r, 1500));

// 检查 profile 是否被自动创建
const { data: profile, error: profileError } = await supabase
  .from("profiles")
  .select("*")
  .eq("id", createData.user.id)
  .maybeSingle();

console.log();
if (profile) {
  console.log(`  🎉 触发器工作正常!`);
  console.log(`     - profile 自动创建:`);
  console.log(`       email: ${profile.email}`);
  console.log(`       name: ${profile.name}`);
  console.log(`       user_role: ${profile.user_role}`);
  console.log(`       plan: ${profile.plan}`);
} else {
  console.log(`  ❌ 触发器没工作!profile 没被自动创建`);
  console.log(`     - profileError: ${profileError?.message || "无 profile"}`);
  console.log(`\n  修复:在 SQL Editor 重跑 D:\\Vibe\\Saas\\supabase\\schema.sql`);
}

// 清理:删除测试用户(连带 profile)
console.log(`\n🧹 清理测试数据...`);
const { error: deleteError } = await supabase.auth.admin.deleteUser(createData.user.id);
if (deleteError) {
  console.log(`  ⚠️  删除用户失败: ${deleteError.message}`);
  console.log(`     你可以手动在 Supabase 后台删除 ${TEST_EMAIL}`);
} else {
  console.log(`  ✅ 清理完成`);
}
