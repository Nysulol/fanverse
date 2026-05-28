"use client";

import { useLocale } from "next-intl";
import { useState } from "react";
import type { PlanTier } from "@/lib/stripe/server";

export function useCheckout() {
  const locale = useLocale() as "en" | "fr";
  const [loading, setLoading] = useState(false);

  async function startCheckout(tier: PlanTier | "free") {
    if (tier === "free") {
      window.location.href = `/${locale}/login?mode=signup`;
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, locale }),
      });

      const data = (await res.json()) as { url?: string; error?: string };

      if (res.status === 401) {
        window.location.href = `/${locale}/login?mode=signup`;
        return;
      }

      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Checkout failed");
      }

      window.location.href = data.url;
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  return { startCheckout, loading };
}
