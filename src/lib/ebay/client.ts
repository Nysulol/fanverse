/**
 * eBay Browse API client — prices scraped every 6h (roadmap J2-4).
 * Requires EBAY_APP_ID, EBAY_CERT_ID in .env.local
 */

export interface EbaySearchResult {
  price: number;
  currency: "USD" | "EUR";
  listingUrl: string;
}

export async function searchPhotocardPrice(
  query: string,
  marketplace: "ebay_us" | "ebay_fr"
): Promise<EbaySearchResult | null> {
  const appId = process.env.EBAY_APP_ID;
  const certId = process.env.EBAY_CERT_ID;

  if (!appId || !certId) {
    return null;
  }

  // OAuth + Browse API integration — wired when keys are provided
  void query;
  void marketplace;
  return null;
}

export function buildPhotocardSearchQuery(
  groupName: string,
  memberName: string | null,
  album: string | null
): string {
  const parts = ["kpop photocard", groupName];
  if (memberName) parts.push(memberName);
  if (album) parts.push(album);
  return parts.join(" ");
}
