import { NextResponse } from "next/server";
import { getCollectionLimit, isPremiumTier } from "@/lib/photocards/limits";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type AddBody = {
  photocard_id: string;
  condition?: "mint" | "good" | "fair";
  notes?: string;
};

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as AddBody;
    if (!body.photocard_id) {
      return NextResponse.json({ error: "photocard_id required" }, { status: 400 });
    }

    const [{ data: profile }, { count }] = await Promise.all([
      supabase
        .from("profiles")
        .select("subscription_tier")
        .eq("id", user.id)
        .single(),
      supabase
        .from("collection_items")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);

    const tier = profile?.subscription_tier ?? "free";
    const limit = getCollectionLimit(tier);

    if (limit !== null && (count ?? 0) >= limit) {
      return NextResponse.json(
        {
          error: "collection_limit_reached",
          limit,
          upgrade: !isPremiumTier(tier),
        },
        { status: 403 }
      );
    }

    const { data, error } = await supabase
      .from("collection_items")
      .insert({
        user_id: user.id,
        photocard_id: body.photocard_id,
        condition: body.condition ?? null,
        notes: body.notes ?? null,
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "already_in_collection" }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json({ id: data.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to add to collection";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const photocardId = searchParams.get("photocard_id");

    if (!photocardId) {
      return NextResponse.json({ error: "photocard_id required" }, { status: 400 });
    }

    const { error } = await supabase
      .from("collection_items")
      .delete()
      .eq("user_id", user.id)
      .eq("photocard_id", photocardId);

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to remove from collection";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
