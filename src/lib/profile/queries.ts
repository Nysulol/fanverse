import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import {
  mapPhotocardRow,
  PHOTOCARD_SELECT,
} from "@/lib/photocards/queries-shared";
import type { CollectionItemWithPhotocard } from "@/types/photocards";

export type PublicProfileData = {
  profile: Pick<
    Profile,
    "id" | "display_name" | "username" | "avatar_url" | "public_profile_slug" | "created_at"
  >;
  items: CollectionItemWithPhotocard[];
  cardCount: number;
};

export async function getOwnProfile(): Promise<Profile | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) return null;
  return data as Profile;
}

export async function getPublicProfileBySlug(
  slug: string,
  locale: "en" | "fr"
): Promise<PublicProfileData | null> {
  const supabase = createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, display_name, username, avatar_url, public_profile_slug, created_at")
    .eq("public_profile_slug", slug)
    .single();

  if (error || !profile) return null;

  const { data: collection, error: collError } = await supabase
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
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });

  if (collError) throw collError;

  const items: CollectionItemWithPhotocard[] = (collection ?? []).map((row) => {
    const photocardRaw = row.photocard as Record<string, unknown> | null;
    if (!photocardRaw) {
      throw new Error("Missing photocard for public collection item");
    }
    return {
      id: row.id,
      user_id: row.user_id,
      photocard_id: row.photocard_id,
      condition: row.condition,
      acquired_at: row.acquired_at,
      notes: row.notes,
      created_at: row.created_at,
      photocard: mapPhotocardRow(photocardRaw, locale, false),
    };
  });

  return {
    profile: profile as PublicProfileData["profile"],
    items,
    cardCount: items.length,
  };
}
