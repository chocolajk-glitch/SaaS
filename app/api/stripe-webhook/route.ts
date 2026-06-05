/**
 * app/api/stripe-webhook/route.ts
 * ----------------------------------------
 * POST /api/stripe-webhook
 * Stripe 支付事件回调入口
 * 关键事件:
 *   - checkout.session.completed  支付成功
 *   - customer.subscription.updated  订阅状态变化
 *   - customer.subscription.deleted  订阅取消
 * ----------------------------------------
 * 重要:DB 写入用 service_role 客户端(createAdminClient)
 *   因为 webhook 来自 Stripe,没有用户 session,RLS 会拦下写入
 * ----------------------------------------
 */

import { NextRequest } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = (await headers()).get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    console.error("[webhook] missing signature or secret");
    return new Response("Missing signature or webhook secret", { status: 400 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error("[webhook] signature verification failed:", err);
    return new Response("Invalid signature", { status: 400 });
  }

  console.log(`[webhook] received: ${event.type} (${event.id})`);

  const supabase = createAdminClient();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(supabase, stripe, session);
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionChange(supabase, subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(supabase, subscription);
        break;
      }

      default:
        console.log(`[webhook] unhandled event type: ${event.type}`);
    }
  } catch (err) {
    console.error(`[webhook] handler error for ${event.type}:`, err);
    return new Response("Webhook handler failed", { status: 500 });
  }

  return new Response("ok", { status: 200 });
}

async function handleCheckoutCompleted(
  supabase: ReturnType<typeof createAdminClient>,
  stripe: Stripe,
  session: Stripe.Checkout.Session
) {
  const userId = session.metadata?.user_id;
  if (!userId) {
    console.error("[webhook] checkout.session.completed: no user_id in metadata");
    return;
  }
  if (!session.subscription) {
    console.error("[webhook] no subscription in session");
    return;
  }

  console.log(`[webhook] checkout completed for user ${userId}, sub=${session.subscription}`);

  const subscription = await stripe.subscriptions.retrieve(
    session.subscription as string
  );

  await syncSubscription(supabase, userId, subscription);
  await syncProfilePlan(supabase, userId, subscription);
}

async function handleSubscriptionChange(
  supabase: ReturnType<typeof createAdminClient>,
  subscription: Stripe.Subscription
) {
  const userId = subscription.metadata?.user_id;
  if (!userId) {
    console.log(`[webhook] subscription ${subscription.id}: no user_id in metadata, skip`);
    return;
  }

  await syncSubscription(supabase, userId, subscription);
  await syncProfilePlan(supabase, userId, subscription);
}

async function handleSubscriptionDeleted(
  supabase: ReturnType<typeof createAdminClient>,
  subscription: Stripe.Subscription
) {
  const userId = subscription.metadata?.user_id;
  if (!userId) {
    return;
  }

  const { error: subError } = await (supabase as any)
    .from("subscriptions")
    .update({ status: "canceled", plan: "free", cancel_at_period_end: true })
    .eq("user_id", userId);

  if (subError) {
    console.error("[webhook] subscription delete update failed:", subError);
    throw subError;
  }

  const { error: profileError } = await (supabase as any)
    .from("profiles")
    .update({ plan: "free" })
    .eq("id", userId);

  if (profileError) {
    console.error("[webhook] profile downgrade failed:", profileError);
    throw profileError;
  }

  console.log(`[webhook] subscription canceled for user ${userId}`);
}

async function syncSubscription(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
  subscription: Stripe.Subscription
) {
  const item = subscription.items.data[0];
  const priceId = item?.price?.id || "";
  const plan = priceId === process.env.STRIPE_PRICE_ID_PRO ? "pro" : "free";

  const periodStart = (item as any)?.current_period_start;
  const periodEnd = (item as any)?.current_period_end;

  const row = {
    user_id: userId,
    stripe_customer_id: subscription.customer as string,
    stripe_subscription_id: subscription.id,
    stripe_price_id: priceId,
    status: subscription.status,
    plan,
    current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    cancel_at_period_end: subscription.cancel_at_period_end,
  };

  console.log(`[webhook] syncSubscription for user ${userId}, status=${subscription.status}, plan=${plan}`);

  const { data, error } = await (supabase as any)
    .from("subscriptions")
    .upsert(row, { onConflict: "user_id" })
    .select();

  if (error) {
    console.error("[webhook] subscription upsert failed:", error);
    throw error;
  }

  console.log(`[webhook] subscription upserted:`, data);
}

async function syncProfilePlan(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
  subscription: Stripe.Subscription
) {
  const plan =
    subscription.status === "active" || subscription.status === "trialing"
      ? "pro"
      : "free";

  const { data, error } = await (supabase as any)
    .from("profiles")
    .update({ plan })
    .eq("id", userId)
    .select();

  if (error) {
    console.error("[webhook] profile update failed:", error);
    throw error;
  }

  console.log(`[webhook] profile.plan updated to ${plan} for user ${userId}:`, data);
}
