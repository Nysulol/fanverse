import { createClient } from "@/lib/supabase/server";
import { getCollectionLimit, isPremiumTier } from "@/lib/photocards/limits";
import { ensureProfile } from "@/lib/profile/ensure-profile";
import { mapPhotocardRow, PHOTOCARD_SELECT } from "@/lib/photocards/queries-shared";
import type {
  CatalogFilters,
  CollectionItemWithPhotocard,
  PhotocardWithRelations,
  UserPhotocardContext,
  WishlistItemWithPhotocard,
} from "@/types/photocards";
import type { Profile } from "@/types/database";

export async function getUserPhotocardContext(): Promise<UserPhotocardContext> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      profile: null,
      collectionIds: new Set(),
      wishlistIds: new Set(),
      canSeePrices: false,
      collectionLimit: getCollectionLimit("free"),
      collectionCount: 0,
      wishlistCount: 0,
    };
  }

  const [{ data: profileRow }, { data: collection }, { data: wishlist }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("collection_items").select("photocard_id").eq("user_id", user.id),
      supabase.from("wishlist_items").select("photocard_id").eq("user_id", user.id),
    ]);

  const typedProfile = profileRow
    ? (profileRow as Profile)
    : await ensureProfile(user);
  const tier = typedProfile?.subscription_tier ?? "free";
  const canSeePrices = isPremiumTier(tier);

  return {
    profile: typedProfile,
    collectionIds: new Set(collection?.map((c) => c.photocard_id) ?? []),
    wishlistIds: new Set(wishlist?.map((w) => w.photocard_id) ?? []),
    canSeePrices,
    collectionLimit: getCollectionLimit(tier),
    collectionCount: collection?.length ?? 0,
    wishlistCount: wishlist?.length ?? 0,
  };
}

export async function getGroups() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("groups")
    .select("*")
    .order("name");

  if (error) throw error;
  return data ?? [];
}

export async function getCatalogPhotocards(
  locale: "en" | "fr",
  filters: CatalogFilters = {}
): Promise<{ cards: PhotocardWithRelations[]; context: UserPhotocardContext }> {
  const supabase = createClient();
  const context = await getUserPhotocardContext();

  let query = supabase
    .from("photocards")
    .select(`${PHOTOCARD_SELECT}, photocard_prices(*)`)
    .order("created_at", { ascending: false });

  if (filters.groupSlug) {
    const { data: group } = await supabase
      .from("groups")
      .select("id")
      .eq("slug", filters.groupSlug)
      .single();
    if (group) query = query.eq("group_id", group.id);
  }

  const { data, error } = await query;
  if (error) throw error;

  let cards = (data ?? []).map((row) =>
    mapPhotocardRow(row as Record<string, unknown>, locale, context.canSeePrices)
  );

  if (filters.search) {
    const q = filters.search.toLowerCase();
    cards = cards.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.album?.toLowerCase().includes(q) ||
        c.member?.stage_name?.toLowerCase().includes(q) ||
        c.group?.name.toLowerCase().includes(q)
    );
  }

  return { cards, context };
}

export async function getUserCollection(
  locale: "en" | "fr"
): Promise<{ items: CollectionItemWithPhotocard[]; context: UserPhotocardContext }> {
  const supabase = createClient();
  const context = await getUserPhotocardContext();

  if (!context.profile) {
    return { items: [], context };
  }

  const { data, error } = await supabase
    .from("collection_items")
    .select(
      `
      *,
      photocard:photocards(
        ${PHOTOCARD_SELECT},
        photocard_prices(*)
      )
    `
    )
    .eq("user_id", context.profile.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  const items: CollectionItemWithPhotocard[] = (data ?? []).map((row) => {
    const photocardRaw = row.photocard as Record<string, unknown> | null;
    if (!photocardRaw) {
      throw new Error("Missing photocard for collection item");
    }
    return {
      id: row.id,
      user_id: row.user_id,
      photocard_id: row.photocard_id,
      condition: row.condition,
      acquired_at: row.acquired_at,
      notes: row.notes,
      created_at: row.created_at,
      photocard: mapPhotocardRow(photocardRaw, locale, context.canSeePrices),
    };
  });

  return { items, context };
}

export async function getUserWishlist(
  locale: "en" | "fr"
): Promise<{ items: WishlistItemWithPhotocard[]; context: UserPhotocardContext }> {
  const supabase = createClient();
  const context = await getUserPhotocardContext();

  if (!context.profile) {
    return { items: [], context };
  }

  const { data, error } = await supabase
    .from("wishlist_items")
    .select(
      `
      *,
      photocard:photocards(
        ${PHOTOCARD_SELECT},
        photocard_prices(*)
      )
    `
    )
    .eq("user_id", context.profile.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  const items: WishlistItemWithPhotocard[] = (data ?? []).map((row) => {
    const photocardRaw = row.photocard as Record<string, unknown> | null;
    if (!photocardRaw) {
      throw new Error("Missing photocard for wishlist item");
    }
    return {
      id: row.id,
      user_id: row.user_id,
      photocard_id: row.photocard_id,
      max_price: row.max_price,
      currency: row.currency,
      notify_on_price_drop: row.notify_on_price_drop,
      created_at: row.created_at,
      photocard: mapPhotocardRow(photocardRaw, locale, context.canSeePrices),
    };
  });

  return { items, context };
}
