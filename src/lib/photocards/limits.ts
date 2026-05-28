export const FREE_COLLECTION_LIMIT = 150;

export function isPremiumTier(tier: string): boolean {
  return tier === "premium" || tier === "pro";
}

export function getCollectionLimit(tier: string): number | null {
  return isPremiumTier(tier) ? null : FREE_COLLECTION_LIMIT;
}
