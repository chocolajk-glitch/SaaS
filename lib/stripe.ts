/**
 * lib/stripe.ts
 * ----------------------------------------
 * Stripe 客户端(服务端用,绝不能 import 到 client 组件)
 * ----------------------------------------
 */

import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (stripeInstance) return stripeInstance;

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY 未配置");
  }

  stripeInstance = new Stripe(key, {
    typescript: true,
  });

  return stripeInstance;
}

export const STRIPE_PRICE_ID_PRO = process.env.STRIPE_PRICE_ID_PRO || "";
