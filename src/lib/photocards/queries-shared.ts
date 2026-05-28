import type { PhotocardWithRelations } from "@/types/photocards";
import type { PhotocardPrice } from "@/types/database";

export const PHOTOCARD_SELECT = `
  *,
  group:groups(id, name, slug),
  member:members(id, name, stage_name)
`;

function pickLatestPrice(
  prices: PhotocardPrice[] | null | undefined,
  locale: "en" | "fr"
): PhotocardPrice | null {
  if (!prices?.length) return null;
  const preferred = locale === "fr" ? "ebay_fr" : "ebay_us";
  const sorted = [...prices].sort(
    (a, b) => new Date(b.scraped_at).getTime() - new Date(a.scraped_at).getTime()
  );
  return (
    sorted.find((p) => p.marketplace === preferred) ??
    sorted.find((p) => p.marketplace.startsWith("ebay")) ??
    sorted[0]
  );
}

export function mapPhotocardRow(
  row: Record<string, unknown>,
  locale: "en" | "fr",
  canSeePrices: boolean
): PhotocardWithRelations {
  const prices = row.photocard_prices as PhotocardPrice[] | undefined;
  const rest = { ...row };
  delete rest.photocard_prices;
  return {
    ...(rest as unknown as PhotocardWithRelations),
    latest_price: canSeePrices ? pickLatestPrice(prices, locale) : null,
  };
}
