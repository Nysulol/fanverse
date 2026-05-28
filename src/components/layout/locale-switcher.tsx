"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const labels: Record<Locale, string> = {
  en: "EN",
  fr: "FR",
};

export function LocaleSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();

  async function switchLocale(nextLocale: Locale) {
    if (nextLocale === locale) return;

    await fetch("/api/locale-preference", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: nextLocale }),
    });

    router.replace(pathname, { locale: nextLocale });
    router.refresh();
  }

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.04] p-1">
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => void switchLocale(loc)}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium transition-all duration-300 ease-out",
            locale === loc
              ? "bg-white/10 text-foreground shadow-sm"
              : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground"
          )}
        >
          {labels[loc]}
        </button>
      ))}
    </div>
  );
}
