"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCheckout } from "@/hooks/use-checkout";
import { Check, ChevronDown, Loader2, Lock, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

const PLANS = ["free", "premium", "pro"] as const;
type Plan = (typeof PLANS)[number];

const PLAN_FEATURES: Record<Plan, { included: string[]; locked: string[] }> = {
  free: {
    included: [
      "collection150",
      "publicProfile",
      "fandomCalendar",
      "streamingGuideBasic",
      "tourCalendar",
    ],
    locked: [
      "collectionUnlimited",
      "marketPrices",
      "portfolioValuation",
      "wishlistAlerts",
      "chartImpact",
      "timezoneSquads",
      "fanProjectFundraising",
      "ticketAlertsPriority",
      "discordSupport24h",
      "multiCollections",
      "fanProjectOrganizerFree",
      "advancedAnalytics",
      "support4h",
      "roadmapVote",
    ],
  },
  premium: {
    included: [
      "collectionUnlimited",
      "publicProfile",
      "fandomCalendar",
      "streamingGuideFull",
      "tourCalendar",
      "marketPrices",
      "portfolioValuation",
      "wishlistAlerts",
      "chartImpact",
      "timezoneSquads",
      "fanProjectFundraising",
      "ticketAlertsPriority",
      "discordSupport24h",
    ],
    locked: [
      "multiCollections",
      "fanProjectOrganizerFree",
      "advancedAnalytics",
      "support4h",
      "roadmapVote",
    ],
  },
  pro: {
    included: [
      "collectionUnlimited",
      "publicProfile",
      "fandomCalendar",
      "streamingGuideFull",
      "tourCalendar",
      "marketPrices",
      "portfolioValuation",
      "wishlistAlerts",
      "chartImpact",
      "timezoneSquads",
      "fanProjectFundraising",
      "ticketAlertsPriority",
      "discordSupport24h",
      "multiCollections",
      "fanProjectOrganizerFree",
      "advancedAnalytics",
      "support4h",
      "roadmapVote",
    ],
    locked: [],
  },
};

export function PricingSection() {
  const t = useTranslations("pricing");
  const { startCheckout, loading } = useCheckout();
  const [expanded, setExpanded] = useState<Plan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<Plan | null>(null);

  function togglePlan(plan: Plan) {
    setExpanded((current) => (current === plan ? null : plan));
  }

  async function handleCta(plan: Plan) {
    setLoadingPlan(plan);
    await startCheckout(plan);
    setLoadingPlan(null);
  }

  return (
    <section id="pricing" className="mx-auto max-w-5xl px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="font-heading text-3xl font-bold md:text-4xl">
          {t("title")}
        </h2>
        <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-gradient-to-r from-brand-purple to-brand-cyan" />
        <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">
          {t("tapToExpand")}
        </p>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isOpen = expanded === plan;
          const { included, locked } = PLAN_FEATURES[plan];
          const isPremium = plan === "premium";

          return (
            <Card
              key={plan}
              role="button"
              tabIndex={0}
              onClick={() => togglePlan(plan)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  togglePlan(plan);
                }
              }}
              className={cn(
                "glass-card cursor-pointer overflow-hidden text-left transition-all duration-300 ease-out",
                isOpen && "border-white/[0.14] shadow-soft",
                isPremium &&
                  "relative border-brand-pink/30 bg-gradient-to-b from-brand-pink/[0.08] to-card/40 shadow-glow md:-mt-2",
                !isPremium && isOpen && "-translate-y-1",
                !isOpen && !isPremium && "hover:-translate-y-1"
              )}
            >
              {isPremium && (
                <>
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-pink via-brand-purple to-brand-cyan" />
                  <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-brand-pink/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-pink">
                    <Sparkles className="size-3" />
                    {t("popular")}
                  </div>
                </>
              )}

              <CardHeader className="pt-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="font-heading text-xl">
                      {t(`${plan}.name`)}
                    </CardTitle>
                    <p className="mt-3 font-heading text-4xl font-bold tracking-tight">
                      {t(`${plan}.price`)}
                      <span className="ml-1 text-base font-normal text-muted-foreground">
                        {t(`${plan}.period`)}
                      </span>
                    </p>
                  </div>
                  <div
                    className={cn(
                      "mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition-transform duration-300 ease-out",
                      isOpen && "rotate-180 bg-white/[0.08]"
                    )}
                  >
                    <ChevronDown className="size-4 text-muted-foreground" />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  {isOpen ? t("collapse") : t("expand")}
                </p>
              </CardHeader>

              <div
                className={cn(
                  "grid transition-all duration-300 ease-out",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                )}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="overflow-hidden">
                  <CardContent className="space-y-5 pb-6 pt-0">
                    <div>
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-400/90">
                        {t("included")}
                      </p>
                      <ul className="space-y-2.5">
                        {included.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2.5 text-sm"
                          >
                            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                              <Check className="size-3 text-emerald-400" />
                            </span>
                            <span>{t(`features.${feature}`)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {locked.length > 0 && (
                      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                        <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          <Lock className="size-3" />
                          {t("notIncluded")}
                        </p>
                        <ul className="space-y-2.5">
                          {locked.map((feature) => (
                            <li
                              key={feature}
                              className="flex items-start gap-2.5 text-sm text-muted-foreground/80"
                            >
                              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/[0.04]">
                                <X className="size-3 text-muted-foreground/50" />
                              </span>
                              <span className="line-through decoration-muted-foreground/30">
                                {t(`features.${feature}`)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {plan === "free" && (
                          <p className="mt-4 text-xs leading-relaxed text-brand-pink/90">
                            {t("fomoFree")}
                          </p>
                        )}
                        {plan === "premium" && (
                          <p className="mt-4 text-xs leading-relaxed text-brand-purple/90">
                            {t("fomoPremium")}
                          </p>
                        )}
                      </div>
                    )}

                    {plan === "pro" && (
                      <div className="rounded-2xl border border-brand-cyan/20 bg-brand-cyan/5 p-4">
                        <p className="text-sm font-medium text-brand-cyan">
                          {t("proBadge")}
                        </p>
                      </div>
                    )}

                    <Button
                      className={cn(
                        "w-full rounded-full",
                        isPremium
                          ? "bg-brand-pink shadow-glow hover:bg-brand-pink/90"
                          : plan === "pro"
                            ? "bg-brand-purple hover:bg-brand-purple/90"
                            : ""
                      )}
                      variant={plan === "free" ? "outline" : "default"}
                      disabled={loading && loadingPlan === plan}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCta(plan);
                      }}
                    >
                      {(loading && loadingPlan === plan) && (
                        <Loader2 className="animate-spin" />
                      )}
                      {t(`${plan}.cta`)}
                    </Button>
                  </CardContent>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
