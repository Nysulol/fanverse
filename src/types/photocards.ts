import type {
  Group,
  Member,
  Photocard,
  PhotocardPrice,
  Profile,
} from "@/types/database";

export interface PhotocardWithRelations extends Photocard {
  group: Pick<Group, "id" | "name" | "slug"> | null;
  member: Pick<Member, "id" | "name" | "stage_name"> | null;
  latest_price: PhotocardPrice | null;
}

export interface CollectionItemWithPhotocard {
  id: string;
  user_id: string;
  photocard_id: string;
  condition: "mint" | "good" | "fair" | null;
  acquired_at: string | null;
  notes: string | null;
  created_at: string;
  photocard: PhotocardWithRelations;
}

export interface CatalogFilters {
  groupSlug?: string;
  search?: string;
}

export interface UserPhotocardContext {
  profile: Profile | null;
  collectionIds: Set<string>;
  wishlistIds: Set<string>;
  canSeePrices: boolean;
  collectionLimit: number | null;
  collectionCount: number;
  wishlistCount: number;
}

/** Serializable subset for client components (Set → string[]). */
export interface ClientPhotocardContext {
  profile: Pick<Profile, "id" | "subscription_tier"> | null;
  collectionIds: string[];
  wishlistIds: string[];
  canSeePrices: boolean;
  collectionLimit: number | null;
  collectionCount: number;
  wishlistCount: number;
}

export interface WishlistItemWithPhotocard {
  id: string;
  user_id: string;
  photocard_id: string;
  max_price: number | null;
  currency: "USD" | "EUR";
  notify_on_price_drop: boolean;
  created_at: string;
  photocard: PhotocardWithRelations;
}

export function toClientContext(ctx: UserPhotocardContext): ClientPhotocardContext {
  return {
    profile: ctx.profile
      ? { id: ctx.profile.id, subscription_tier: ctx.profile.subscription_tier }
      : null,
    collectionIds: Array.from(ctx.collectionIds),
    wishlistIds: Array.from(ctx.wishlistIds),
    canSeePrices: ctx.canSeePrices,
    collectionLimit: ctx.collectionLimit,
    collectionCount: ctx.collectionCount,
    wishlistCount: ctx.wishlistCount,
  };
}
