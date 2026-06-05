/**
 * lib/quota.ts
 * ----------------------------------------
 * 检查用户的生成配额
 * - free 用户:每天 3 次
 * - pro / team:不限
 * ----------------------------------------
 */

import { createClient } from "@/lib/supabase/server";

export const FREE_DAILY_LIMIT = 3;

export interface QuotaResult {
  allowed: boolean;
  remaining: number | "unlimited";
  plan: "free" | "pro" | "team";
  usedToday: number;
  limit: number | null;
}

export async function checkQuota(userId: string, userPlan: string): Promise<QuotaResult> {
  const plan = (userPlan || "free") as "free" | "pro" | "team";

  if (plan === "pro" || plan === "team") {
    return {
      allowed: true,
      remaining: "unlimited",
      plan,
      usedToday: 0,
      limit: null,
    };
  }

  const supabase = await createClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("generations")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", today.toISOString());

  const used = count || 0;
  const remaining = Math.max(0, FREE_DAILY_LIMIT - used);

  return {
    allowed: used < FREE_DAILY_LIMIT,
    remaining,
    plan,
    usedToday: used,
    limit: FREE_DAILY_LIMIT,
  };
}
