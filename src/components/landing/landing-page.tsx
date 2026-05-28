"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Suspense } from "react";
import { CheckoutBanner } from "@/components/landing/checkout-banner";
import { PricingSection } from "@/components/landing/pricing-section";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Calendar,
  ChartBar,
  CreditCard,
  Megaphone,
  Music,
  Sparkles,
  Ticket,
} from "lucide-react";
import { cn } from "@/lib/utils";

const moduleIcons = {
  photocardHub: CreditCard,
  streamCommand: Music,
  concertIntel: Ticket,
  fandomCalendar: Calendar,
  projectStudio: Megaphone,
  fanDashboard: ChartBar,
} as const;

const moduleAccent: Record<
  keyof typeof moduleIcons,
  { bg: string; icon: string }
> = {
  photocardHub: {
    bg: "from-brand-pink/20 to-brand-pink/5",
    icon: "text-brand-pink",
  },
  streamCommand: {
    bg: "from-brand-purple/20 to-brand-purple/5",
    icon: "text-brand-purple",
  },
  concertIntel: {
    bg: "from-amber-400/20 to-amber-400/5",
    icon: "text-amber-300",
  },
  fandomCalendar: {
    bg: "from-emerald-400/20 to-emerald-400/5",
    icon: "text-emerald-300",
  },
  projectStudio: {
    bg: "from-brand-cyan/20 to-brand-cyan/5",
    icon: "text-brand-cyan",
  },
  fanDashboard: {
    bg: "from-orange-400/20 to-orange-400/5",
    icon: "text-orange-300",
  },
};

const moduleKeys = Object.keys(moduleIcons) as (keyof typeof moduleIcons)[];

export function LandingPage() {
  const tHero = useTranslations("hero");
  const tModules = useTranslations("modules");

  return (
    <>
      <section className="relative mx-auto max-w-5xl px-6 pb-8 pt-16 text-center md:pt-24">
        <div className="animate-fade-up mb-8 inline-flex">
          <Badge
            variant="outline"
            className="section-pill h-auto gap-2 border-brand-purple/30 py-2 pr-4"
          >
            <Sparkles className="size-3.5" />
            {tHero("badge")}
          </Badge>
        </div>

        <h1 className="animate-fade-up-delay-1 font-heading text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl md:text-7xl">
          {tHero("title")}
          <br />
          <span className="bg-gradient-to-r from-brand-pink via-brand-purple to-brand-cyan bg-clip-text text-transparent">
            {tHero("titleHighlight")}
          </span>
        </h1>

        <p className="animate-fade-up-delay-2 mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          {tHero("subtitle")}
        </p>

        <div className="animate-fade-up-delay-3 mt-11 flex flex-wrap items-center justify-center gap-4">
          <Button
            size="lg"
            className="btn-pill h-12 bg-brand-pink px-8 text-base shadow-glow hover:bg-brand-pink/90"
          >
            {tHero("ctaPrimary")}
          </Button>
          <Link
            href="#pricing"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "btn-pill h-12 border-white/10 bg-white/[0.03] px-8 text-base hover:bg-white/[0.07]"
            )}
          >
            {tHero("ctaSecondary")}
          </Link>
        </div>

        <div className="animate-float pointer-events-none absolute -right-4 top-32 hidden h-20 w-20 rounded-3xl bg-gradient-to-br from-brand-pink/20 to-transparent blur-sm lg:block" />
        <div className="animate-float pointer-events-none absolute -left-6 top-48 hidden h-16 w-16 rounded-full bg-gradient-to-br from-brand-purple/25 to-transparent blur-sm lg:block [animation-delay:1.5s]" />
      </section>

      <section id="modules" className="mx-auto max-w-5xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="font-heading text-3xl font-bold md:text-4xl">
            {tModules("title")}
          </h2>
          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-gradient-to-r from-brand-pink to-brand-purple" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {moduleKeys.map((key) => {
            const Icon = moduleIcons[key];
            const accent = moduleAccent[key];

            return (
              <Card
                key={key}
                className="group/card glass-card hover:-translate-y-1.5 hover:border-white/[0.12] hover:shadow-glow-purple"
              >
                <CardHeader className="gap-3">
                  <div
                    className={cn(
                      "icon-bubble bg-gradient-to-br",
                      accent.bg
                    )}
                  >
                    <Icon className={cn("h-5 w-5", accent.icon)} />
                  </div>
                  <CardTitle className="font-heading text-lg">
                    {tModules(`${key}.title`)}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {tModules(`${key}.description`)}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      <Suspense>
        <div className="mx-auto max-w-5xl px-6">
          <CheckoutBanner />
        </div>
      </Suspense>

      <PricingSection />
    </>
  );
}
