import { NextResponse } from "next/server";
import { isValidSlug, normalizeSlug } from "@/lib/profile/slug";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type UpdateBody = {
  display_name?: string | null;
  username?: string | null;
  public_profile_slug?: string | null;
  locale?: "en" | "fr";
  timezone?: string;
  currency?: "USD" | "EUR";
};

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) throw error;

    return NextResponse.json({ profile: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as UpdateBody;
    const updates: Record<string, unknown> = {};

    if (body.display_name !== undefined) {
      updates.display_name = body.display_name?.trim() || null;
    }

    if (body.username !== undefined) {
      const username = body.username?.trim().replace(/^@/, "") || null;
      updates.username = username;
    }

    if (body.public_profile_slug !== undefined) {
      if (body.public_profile_slug === null || body.public_profile_slug === "") {
        updates.public_profile_slug = null;
      } else {
        const slug = normalizeSlug(body.public_profile_slug);
        if (!isValidSlug(slug)) {
          return NextResponse.json({ error: "invalid_slug" }, { status: 400 });
        }
        updates.public_profile_slug = slug;
      }
    }

    if (body.locale !== undefined) updates.locale = body.locale;
    if (body.timezone !== undefined) updates.timezone = body.timezone;
    if (body.currency !== undefined) updates.currency = body.currency;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "no_updates" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        if (updates.public_profile_slug !== undefined) {
          return NextResponse.json({ error: "slug_taken" }, { status: 409 });
        }
        if (updates.username !== undefined) {
          return NextResponse.json({ error: "username_taken" }, { status: 409 });
        }
        return NextResponse.json({ error: "duplicate_value" }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json({ profile: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
