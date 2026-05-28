import type { User } from "@supabase/supabase-js";

export function googleDisplayName(user: User): string | null {
  const meta = user.user_metadata ?? {};
  const name =
    (meta.full_name as string | undefined) ??
    (meta.name as string | undefined) ??
    (meta.display_name as string | undefined);
  return name?.trim() || user.email?.split("@")[0] || null;
}

export function googleAvatarUrl(user: User): string | null {
  const meta = user.user_metadata ?? {};
  return (
    (meta.avatar_url as string | undefined) ??
    (meta.picture as string | undefined) ??
    null
  );
}
