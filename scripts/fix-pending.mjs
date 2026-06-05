/**
 * scripts/fix-pending.mjs
 * ----------------------------------------
 * 把卡在 pending 状态、没有 result 的记录标记为 failed
 * 跑法: node scripts/fix-pending.mjs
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

const { data, error } = await supabase
  .from("generations")
  .update({
    status: "failed",
    error_message: "数据库修复前卡住的记录,可删除",
  })
  .eq("status", "pending")
  .is("result", null)
  .select("id, product_name");

if (error) {
  console.log("❌", error.message);
  process.exit(1);
}

if (!data || data.length === 0) {
  console.log("✅ 没有需要修复的记录");
} else {
  console.log(`✅ 已把 ${data.length} 条卡住的记录标记为 failed:`);
  data.forEach((r) => console.log(`  - ${r.product_name} (${r.id})`));
  console.log("\n💡 提示:可以删除这些记录,或者留作历史");
}
