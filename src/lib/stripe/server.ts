import Stripe from "stripe";

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeClient) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    stripeClient = new Stripe(secretKey, {
      typescript: true,
    });
  }
  return stripeClient;
}

export const STRIPE_PLANS = {
  premium: {
    en: process.env.STRIPE_PRICE_PREMIUM_USD ?? "",
    fr: process.env.STRIPE_PRICE_PREMIUM_EUR ?? "",
  },
  pro: {
    en: process.env.STRIPE_PRICE_PRO_USD ?? "",
    fr: process.env.STRIPE_PRICE_PRO_EUR ?? "",
  },
} as const;

export type PlanTier = keyof typeof STRIPE_PLANS;
