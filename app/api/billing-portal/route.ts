/**
 * app/api/billing-portal/route.ts
 * ----------------------------------------
 * POST /api/billing-portal
 * 给当前登录用户创建一个 Stripe Customer Portal Session
 * 返回 URL,前端跳转
 * ----------------------------------------
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data: subscription } = await admin
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!(subscription as any)?.stripe_customer_id) {
      return NextResponse.json(
        { error: "你还没有订阅,请先升级到 Pro" },
        { status: 400 }
      );
    }

    const stripe = getStripe();
    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    const session = await stripe.billingPortal.sessions.create({
      customer: (subscription as any).stripe_customer_id,
      return_url: `${origin}/billing`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[/api/billing-portal] error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "创建管理会话失败" },
      { status: 500 }
    );
  }
}
