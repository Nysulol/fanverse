import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { googleAvatarUrl, googleDisplayName } from "@/lib/auth/google-metadata";
import type { Profile } from "@/types/database";
import type { User } from "@supabase/supabase-js";

/** Returns the user's profile, creating one via service role if the trigger missed it. */
export async function ensureProfile(user: User): Promise<Profile> {
  const supabase = createClient();
  const { data: existing } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) return existing as Profile;

  const admin = createAdminClient();
  const { data: created, error } = await admin
    .from("profiles")
    .upsert(
      {
        id: user.id,
        display_name: googleDisplayName(user),
        avatar_url: googleAvatarUrl(user),
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (error || !created) {
    throw error ?? new Error("Failed to create profile");
  }

  return created as Profile;
}
