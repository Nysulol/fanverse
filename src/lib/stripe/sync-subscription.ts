import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SubscriptionTier } from "@/types/database";
import { getTierFromPriceId } from "@/lib/stripe/plans";

type DbStatus =
  | "active"
  | "canceled"
  | "past_due"
  | "trialing"
  | "incomplete";

function mapStripeStatus(status: Stripe.Subscription.Status): DbStatus {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "canceled":
    case "unpaid":
      return "canceled";
    default:
      return "incomplete";
  }
}

function resolveUserId(subscription: Stripe.Subscription): string | null {
  return subscription.metadata.user_id ?? null;
}

function resolveTier(subscription: Stripe.Subscription): SubscriptionTier | null {
  const priceId = subscription.items.data[0]?.price.id;
  if (!priceId) return null;
  return getTierFromPriceId(priceId);
}

export async function syncStripeSubscription(
  subscription: Stripe.Subscription,
  fallbackUserId?: string
): Promise<void> {
  const supabase = createAdminClient();
  const userId = resolveUserId(subscription) ?? fallbackUserId ?? null;
  const tier = resolveTier(subscription);
  const priceId = subscription.items.data[0]?.price.id;
  const status = mapStripeStatus(subscription.status);

  if (!userId || !tier || !priceId) {
    console.error("Stripe subscription missing metadata", {
      subscriptionId: subscription.id,
      userId,
      tier,
      priceId,
    });
    return;
  }

  const isActive = status === "active" || status === "trialing";
  const profileTier: SubscriptionTier = isActive ? tier : "free";

  const item = subscription.items.data[0];
  const periodStart = item?.current_period_start ?? subscription.billing_cycle_anchor;
  const periodEnd = item?.current_period_end ?? subscription.billing_cycle_anchor;

  const { error: subError } = await supabase.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_subscription_id: subscription.id,
      stripe_price_id: priceId,
      tier,
      status,
      current_period_start: new Date(periodStart * 1000).toISOString(),
      current_period_end: new Date(periodEnd * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_subscription_id" }
  );

  if (subError) {
    throw new Error(`Failed to upsert subscription: ${subError.message}`);
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      subscription_tier: profileTier,
      stripe_customer_id:
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer.id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (profileError) {
    throw new Error(`Failed to update profile: ${profileError.message}`);
  }
}

export async function markSubscriptionPastDue(
  subscription: Stripe.Subscription
): Promise<void> {
  const supabase = createAdminClient();
  const userId = resolveUserId(subscription);

  if (!userId) return;

  await supabase
    .from("subscriptions")
    .update({ status: "past_due", updated_at: new Date().toISOString() })
    .eq("stripe_subscription_id", subscription.id);

  await supabase
    .from("profiles")
    .update({ subscription_tier: "free", updated_at: new Date().toISOString() })
    .eq("id", userId);
}
