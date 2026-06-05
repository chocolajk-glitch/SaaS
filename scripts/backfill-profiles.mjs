/**
 * scripts/backfill-profiles.mjs
 * ----------------------------------------
 * 一次性:给所有没有 profile 的 auth.users 补建 profile
 * 用法: node scripts/backfill-profiles.mjs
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

const PLAN_OVERRIDE = {
  "alice@startup.io": { plan: "pro", user_role: "admin" },
  "bob@studio.co":    { plan: "team", user_role: "user" },
  "carol@indie.dev":  { plan: "free", user_role: "user" },
  "frank@demo.cn":    { plan: "free", user_role: "user" },
};

const { data: usersData } = await supabase.auth.admin.listUsers({ perPage: 1000 });
const users = usersData?.users || [];
console.log(`🔍 找到 ${users.length} 个 auth.users\n`);

let created = 0, skipped = 0;

for (const u of users) {
  const override = PLAN_OVERRIDE[u.email];
  const plan = override?.plan || "free";
  const user_role = override?.user_role || "user";
  const name = u.user_metadata?.name || u.email.split("@")[0];

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", u.id)
    .maybeSingle();

  if (existing) {
    process.stdout.write(`  → ${u.email.padEnd(25)} 已存在 profile,跳过\n`);
    skipped++;
    continue;
  }

  const { error } = await supabase.from("profiles").insert({
    id: u.id,
    email: u.email,
    name,
    user_role,
    plan,
  });

  if (error) {
    console.log(`  ❌ ${u.email}: ${error.message}`);
  } else {
    process.stdout.write(`  → ${u.email.padEnd(25)} ✅ [${user_role}/${plan}]\n`);
    created++;
  }
}

console.log(`\n🎉 完成!创建 ${created} 个,跳过 ${skipped} 个\n`);
