import type { PlanTier } from "./server";

export function getPriceId(tier: PlanTier, currency: "USD" | "EUR"): string {
  const map = {
    premium: {
      USD: process.env.STRIPE_PRICE_PREMIUM_USD,
      EUR: process.env.STRIPE_PRICE_PREMIUM_EUR,
    },
    pro: {
      USD: process.env.STRIPE_PRICE_PRO_USD,
      EUR: process.env.STRIPE_PRICE_PRO_EUR,
    },
  };

  const priceId = map[tier][currency];
  if (!priceId) {
    throw new Error(`Missing Stripe price for ${tier} ${currency}`);
  }
  return priceId;
}

export function getTierFromPriceId(priceId: string): PlanTier | null {
  const premiumIds = [
    process.env.STRIPE_PRICE_PREMIUM_USD,
    process.env.STRIPE_PRICE_PREMIUM_EUR,
  ].filter(Boolean);

  const proIds = [
    process.env.STRIPE_PRICE_PRO_USD,
    process.env.STRIPE_PRICE_PRO_EUR,
  ].filter(Boolean);

  if (premiumIds.includes(priceId)) return "premium";
  if (proIds.includes(priceId)) return "pro";
  return null;
}
