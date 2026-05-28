"use client";

import { useState } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { Globe, Loader2 } from "lucide-react";

type Props = {
  suggestedLocale: Locale;
  currentLocale: Locale;
};

export function LanguageGate({ suggestedLocale, currentLocale }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState<Locale | null>(null);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  async function choose(locale: Locale) {
    setLoading(locale);
    try {
      const res = await fetch("/api/locale-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale }),
      });
      if (!res.ok) throw new Error("failed");
      setDismissed(true);
      router.replace(pathname, { locale });
      router.refresh();
    } catch {
      setLoading(null);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-md" aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="language-gate-title"
        className="glass relative w-full max-w-md rounded-3xl border border-white/[0.1] p-8 shadow-glow"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-pink/10">
          <Globe className="size-7 text-brand-pink" />
        </div>

        <h2
          id="language-gate-title"
          className="mt-6 text-center font-heading text-2xl font-bold leading-tight"
        >
          Choose your language
          <span className="mt-1 block text-lg font-normal text-muted-foreground">
            Choisis ta langue
          </span>
        </h2>

        <p className="mt-3 text-center text-sm text-muted-foreground">
          {suggestedLocale === "fr" ? (
            <>
              Suggested for you · <span className="text-brand-cyan">Français</span>
            </>
          ) : (
            <>
              Suggested for you · <span className="text-brand-cyan">English</span>
            </>
          )}
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <LanguageOption
            locale="en"
            label="English"
            sublabel="International"
            suggested={suggestedLocale === "en"}
            loading={loading === "en"}
            disabled={loading !== null}
            onSelect={() => void choose("en")}
          />
          <LanguageOption
            locale="fr"
            label="Français"
            sublabel="France & francophonie"
            suggested={suggestedLocale === "fr"}
            loading={loading === "fr"}
            disabled={loading !== null}
            onSelect={() => void choose("fr")}
          />
        </div>

        {currentLocale !== suggestedLocale && (
          <p className="mt-5 text-center text-[11px] text-muted-foreground/80">
            {suggestedLocale === "fr"
              ? "Suggestion basée sur ta localisation ou ton navigateur."
              : "Suggestion based on your location or browser settings."}
          </p>
        )}

        <button
          type="button"
          disabled={loading !== null}
          onClick={() => void choose(currentLocale)}
          className="mt-6 w-full text-center text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline disabled:opacity-50"
        >
          {currentLocale === "fr" ? "Continuer en français" : "Continue in English"}
        </button>
      </div>
    </div>
  );
}

function LanguageOption({
  locale,
  label,
  sublabel,
  suggested,
  loading,
  disabled,
  onSelect,
}: {
  locale: Locale;
  label: string;
  sublabel: string;
  suggested: boolean;
  loading: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "relative h-auto flex-col gap-1 rounded-2xl border-white/10 py-5 transition-all duration-300",
        suggested &&
          "border-brand-pink/40 bg-brand-pink/5 shadow-glow hover:bg-brand-pink/10",
        locale === "fr" && suggested && "border-brand-cyan/30 bg-brand-cyan/5"
      )}
    >
      {suggested && (
        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-brand-pink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
          {locale === "fr" ? "Suggéré" : "Suggested"}
        </span>
      )}
      {loading ? (
        <Loader2 className="size-5 animate-spin" />
      ) : (
        <>
          <span className="font-heading text-lg font-bold">{label}</span>
          <span className="text-xs font-normal text-muted-foreground">{sublabel}</span>
        </>
      )}
    </Button>
  );
}
