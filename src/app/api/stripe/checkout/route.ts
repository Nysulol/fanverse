import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPriceId } from "@/lib/stripe/plans";
import { getStripe, type PlanTier } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type CheckoutBody = {
  tier?: PlanTier;
  locale?: "en" | "fr";
};

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const admin = createAdminClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as CheckoutBody;
    const tier = body.tier ?? "premium";
    const locale = body.locale ?? "en";
    const currency = locale === "fr" ? "EUR" : "USD";

    if (tier !== "premium" && tier !== "pro") {
      return NextResponse.json({ error: "Invalid plan tier" }, { status: 400 });
    }

    const stripe = getStripe();
    const priceId = getPriceId(tier, currency);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const { data: profile } = await admin
      .from("profiles")
      .select("stripe_customer_id, locale, currency")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile) {
      await admin.from("profiles").upsert(
        {
          id: user.id,
          locale,
          currency,
          display_name: user.email?.split("@")[0] ?? null,
        },
        { onConflict: "id" }
      );
    }

    let customerId = profile?.stripe_customer_id ?? undefined;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email ?? undefined,
        metadata: { user_id: user.id },
      });
      customerId = customer.id;

      await admin
        .from("profiles")
        .update({
          stripe_customer_id: customerId,
          locale,
          currency,
        })
        .eq("id", user.id);
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/${locale}?checkout=success`,
      cancel_url: `${appUrl}/${locale}?checkout=cancel`,
      allow_promotion_codes: true,
      subscription_data: {
        metadata: { user_id: user.id, tier },
      },
      metadata: { user_id: user.id, tier },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    console.error("Stripe checkout error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
