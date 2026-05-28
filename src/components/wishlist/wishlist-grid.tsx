"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/photocards/format";
import { PhotocardCard } from "@/components/photocards/photocard-card";
import type { WishlistItemWithPhotocard } from "@/types/photocards";

type Props = {
  items: WishlistItemWithPhotocard[];
  canSeePrices: boolean;
};

export function WishlistGrid({ items, canSeePrices }: Props) {
  const t = useTranslations("wishlist");
  const locale = useLocale() as "en" | "fr";
  const router = useRouter();

  if (items.length === 0) {
    return (
      <div className="glass rounded-3xl py-16 text-center text-muted-foreground">
        {t("empty")}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <WishlistItemCard
          key={item.id}
          item={item}
          canSeePrices={canSeePrices}
          locale={locale}
          onUpdate={() => router.refresh()}
        />
      ))}
    </div>
  );
}

function WishlistItemCard({
  item,
  canSeePrices,
  locale,
  onUpdate,
}: {
  item: WishlistItemWithPhotocard;
  canSeePrices: boolean;
  locale: "en" | "fr";
  onUpdate: () => void;
}) {
  const t = useTranslations("wishlist");
  const [loading, setLoading] = useState(false);
  const priceLabel = canSeePrices
    ? formatPrice(item.photocard.latest_price, locale)
    : null;

  const targetMet =
    canSeePrices &&
    priceLabel &&
    item.max_price != null &&
    item.photocard.latest_price != null &&
    Number(item.photocard.latest_price.price) <= item.max_price;

  async function toggleNotify() {
    setLoading(true);
    try {
      await fetch("/api/wishlist", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photocard_id: item.photocard_id,
          notify_on_price_drop: !item.notify_on_price_drop,
        }),
      });
      onUpdate();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <PhotocardCard
        card={item.photocard}
        inCollection={false}
        inWishlist
        canSeePrices={canSeePrices}
        showRemoveWishlist
        readOnly
      />
      <div className="glass rounded-2xl p-3 space-y-2">
        {item.max_price != null && (
          <p className="text-xs text-muted-foreground">
            {t("maxPrice")}:{" "}
            <span className="text-foreground">
              {new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
                style: "currency",
                currency: item.currency,
              }).format(item.max_price)}
            </span>
          </p>
        )}
        {targetMet && (
          <p className="text-xs font-medium text-brand-cyan">{t("priceTargetMet")}</p>
        )}
        {canSeePrices ? (
          <Button
            variant="outline"
            size="sm"
            className="w-full rounded-full text-xs"
            disabled={loading}
            onClick={() => void toggleNotify()}
          >
            {loading ? (
              <Loader2 className="size-3 animate-spin" />
            ) : item.notify_on_price_drop ? (
              <>
                <Bell className="size-3" />
                {t("alertsOn")}
              </>
            ) : (
              <>
                <BellOff className="size-3" />
                {t("alertsOff")}
              </>
            )}
          </Button>
        ) : (
          <p className="text-center text-[10px] text-muted-foreground">{t("alertsPremium")}</p>
        )}
      </div>
    </div>
  );
}
