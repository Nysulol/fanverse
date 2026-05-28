import type { PhotocardPrice } from "@/types/database";
import type { CollectionItemWithPhotocard } from "@/types/photocards";

export function formatPrice(
  price: PhotocardPrice | null,
  locale: "en" | "fr"
): string | null {
  if (!price) return null;
  const value = Number(price.price);
  if (locale === "fr" || price.currency === "EUR") {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(value);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

export function computePortfolioValue(
  items: CollectionItemWithPhotocard[],
  locale: "en" | "fr"
): string {
  const currency = locale === "fr" ? "EUR" : "USD";
  const total = items.reduce((sum, item) => {
    const p = item.photocard.latest_price;
    if (!p || p.currency !== currency) return sum;
    return sum + Number(p.price);
  }, 0);

  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
    style: "currency",
    currency,
  }).format(total);
}
