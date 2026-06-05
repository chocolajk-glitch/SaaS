/**
 * app/api/checkout/route.ts
 * ----------------------------------------
 * POST /api/checkout
 * 创建一个 Stripe Checkout Session,返回 URL
 * 前端拿到 URL 后用 window.location.href 跳转
 * ----------------------------------------
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStripe, STRIPE_PRICE_ID_PRO } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    if (!STRIPE_PRICE_ID_PRO) {
      return NextResponse.json(
        { error: "STRIPE_PRICE_ID_PRO 未配置" },
        { status: 500 }
      );
    }

    const { data: existingSub } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id, status")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingSub?.status === "active") {
      return NextResponse.json(
        { error: "你已经是 Pro 用户了" },
        { status: 400 }
      );
    }

    const stripe = getStripe();
    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    const sessionParams: any = {
      mode: "subscription",
      line_items: [{ price: STRIPE_PRICE_ID_PRO, quantity: 1 }],
      success_url: `${origin}/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/billing?canceled=true`,
      metadata: { user_id: user.id },
      subscription_data: {
        metadata: { user_id: user.id },
      },
      allow_promotion_codes: true,
    };

    if (existingSub?.stripe_customer_id) {
      sessionParams.customer = existingSub.stripe_customer_id;
    } else {
      sessionParams.customer_email = user.email;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[/api/checkout] error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "创建支付会话失败" },
      { status: 500 }
    );
  }
}
