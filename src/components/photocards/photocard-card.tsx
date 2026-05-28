"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/photocards/format";
import type { PhotocardWithRelations } from "@/types/photocards";
import { CreditCard, Heart, Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";

type Props = {
  card: PhotocardWithRelations;
  inCollection: boolean;
  canSeePrices: boolean;
  inWishlist?: boolean;
  showRemove?: boolean;
  showRemoveWishlist?: boolean;
  readOnly?: boolean;
  condition?: string | null;
};

export function PhotocardCard({
  card,
  inCollection,
  canSeePrices,
  inWishlist = false,
  showRemove = false,
  showRemoveWishlist = false,
  readOnly = false,
  condition,
}: Props) {
  const t = useTranslations("photocards");
  const locale = useLocale() as "en" | "fr";
  const router = useRouter();
  const [loading, setLoading] = useState<"collection" | "wishlist" | null>(null);

  const priceLabel = canSeePrices
    ? formatPrice(card.latest_price, locale)
    : null;

  async function toggleCollection() {
    setLoading("collection");
    try {
      if (inCollection || showRemove) {
        const res = await fetch(`/api/collection?photocard_id=${card.id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("delete_failed");
      } else {
        const res = await fetch("/api/collection", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photocard_id: card.id }),
        });
        const data = await res.json();
        if (res.status === 401) {
          window.location.href = `/${locale}/login`;
          return;
        }
        if (res.status === 403 && data.error === "collection_limit_reached") {
          alert(t("limitReached", { limit: data.limit }));
          return;
        }
        if (!res.ok) throw new Error(data.error);
      }
      router.refresh();
    } catch (err) {
      console.error(err);
      alert(t("errorGeneric"));
    } finally {
      setLoading(null);
    }
  }

  async function toggleWishlist() {
    setLoading("wishlist");
    try {
      if (inWishlist || showRemoveWishlist) {
        const res = await fetch(`/api/wishlist?photocard_id=${card.id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("delete_failed");
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photocard_id: card.id }),
        });
        if (res.status === 401) {
          window.location.href = `/${locale}/login`;
          return;
        }
        if (!res.ok) throw new Error((await res.json()).error);
      }
      router.refresh();
    } catch (err) {
      console.error(err);
      alert(t("errorGeneric"));
    } finally {
      setLoading(null);
    }
  }

  return (
    <Card className="glass-card overflow-hidden transition-all duration-300 hover:border-white/[0.12]">
      <div className="flex aspect-[3/4] items-center justify-center bg-gradient-to-br from-brand-pink/10 via-brand-purple/10 to-brand-cyan/5">
        <CreditCard className="size-12 text-muted-foreground/40" />
      </div>
      <CardHeader className="gap-2 pb-2">
        <div className="flex flex-wrap gap-1.5">
          {card.group && (
            <Badge variant="outline" className="rounded-full text-[10px]">
              {card.group.name}
            </Badge>
          )}
          {card.rarity && (
            <Badge
              variant="outline"
              className="rounded-full border-brand-purple/30 text-[10px] text-brand-purple"
            >
              {card.rarity}
            </Badge>
          )}
        </div>
        <CardTitle className="font-heading text-base leading-snug">
          {card.member?.stage_name ?? card.name}
        </CardTitle>
        <p className="text-xs text-muted-foreground">{card.album ?? card.name}</p>
      </CardHeader>
      <CardContent className="space-y-3 pb-5">
        {condition && (
          <p className="text-xs text-muted-foreground">
            {t("condition")}: <span className="text-foreground">{condition}</span>
          </p>
        )}

        <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2">
          {canSeePrices && priceLabel ? (
            <span className="font-heading text-sm font-semibold text-brand-cyan">
              {priceLabel}
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Lock className="size-3" />
              {readOnly ? t("priceHidden") : t("priceLocked")}
            </span>
          )}
          {card.latest_price?.marketplace && canSeePrices && (
            <span className="text-[10px] uppercase text-muted-foreground">
              {card.latest_price.marketplace.replace("_", " ")}
            </span>
          )}
        </div>

        {!readOnly && (
          <Button
            className={cn(
              "w-full rounded-full",
              inCollection || showRemove
                ? "border-destructive/30 text-destructive hover:bg-destructive/10"
                : "bg-brand-pink hover:bg-brand-pink/90"
            )}
            variant={inCollection || showRemove ? "outline" : "default"}
            disabled={loading !== null}
            onClick={() => void toggleCollection()}
          >
            {loading === "collection" ? (
              <Loader2 className="animate-spin" />
            ) : inCollection || showRemove ? (
              <>
                <Trash2 className="size-4" />
                {t("remove")}
              </>
            ) : (
              <>
                <Plus className="size-4" />
                {t("addToCollection")}
              </>
            )}
          </Button>
        )}

        {(!readOnly || showRemoveWishlist) && (
          <Button
            className={cn(
              "w-full rounded-full",
              inWishlist || showRemoveWishlist
                ? "border-brand-pink/30 text-brand-pink hover:bg-brand-pink/10"
                : ""
            )}
            variant={inWishlist || showRemoveWishlist ? "outline" : "secondary"}
            disabled={loading !== null}
            onClick={() => void toggleWishlist()}
          >
            {loading === "wishlist" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                <Heart
                  className={cn(
                    "size-4",
                    (inWishlist || showRemoveWishlist) && "fill-brand-pink"
                  )}
                />
                {inWishlist || showRemoveWishlist ? t("removeWishlist") : t("addToWishlist")}
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function CollectionStats({
  count,
  limit,
  portfolioValue,
  canSeePrices,
  tier = "free",
}: {
  count: number;
  limit: number | null;
  portfolioValue: string;
  canSeePrices: boolean;
  tier?: "free" | "premium" | "pro";
}) {
  const t = useTranslations("photocards");

  const tierLabel =
    tier === "pro" ? t("tierPro") : tier === "premium" ? t("tierPremium") : t("tierFree");

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="glass rounded-2xl p-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {t("statsCards")}
        </p>
        <p className="mt-1 font-heading text-2xl font-bold">
          {count}
          {limit !== null && (
            <span className="text-base font-normal text-muted-foreground">
              {" "}
              / {limit}
            </span>
          )}
        </p>
      </div>
      <div className="glass rounded-2xl p-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {t("statsValue")}
        </p>
        <p className="mt-1 font-heading text-2xl font-bold">
          {canSeePrices ? portfolioValue : "—"}
        </p>
        {!canSeePrices && (
          <Link
            href="/#pricing"
            className={cn(buttonVariants({ variant: "link", size: "sm" }), "mt-1 h-auto p-0 text-xs")}
          >
            {t("unlockPrices")}
          </Link>
        )}
      </div>
      <div className="glass rounded-2xl p-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {t("statsTier")}
        </p>
        <p className="mt-1 font-heading text-2xl font-bold capitalize">
          {tierLabel}
        </p>
      </div>
    </div>
  );
}

export function PublicProfileStats({ cardCount }: { cardCount: number }) {
  const t = useTranslations("publicProfile");

  return (
    <div className="glass inline-flex rounded-2xl px-6 py-4">
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {t("statsCards")}
        </p>
        <p className="mt-1 font-heading text-2xl font-bold">{cardCount}</p>
      </div>
    </div>
  );
}
