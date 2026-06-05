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

const s = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: users } = await s.auth.admin.listUsers({ perPage: 10 });
console.log("auth.users 数量:", users?.users?.length || 0);
users?.users?.forEach(u => console.log("  -", u.email, u.id));

const { data: profiles } = await s.from("profiles").select("*");
console.log("\nprofiles 数量:", profiles?.length || 0);
console.log(profiles);
