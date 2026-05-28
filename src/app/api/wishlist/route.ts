import { NextResponse } from "next/server";
import { isPremiumTier } from "@/lib/photocards/limits";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type AddBody = {
  photocard_id: string;
  max_price?: number;
  currency?: "USD" | "EUR";
  notify_on_price_drop?: boolean;
};

type PatchBody = {
  photocard_id: string;
  max_price?: number | null;
  notify_on_price_drop?: boolean;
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

    const { data: profile } = await supabase
      .from("profiles")
      .select("currency")
      .eq("id", user.id)
      .single();

    const { data, error } = await supabase
      .from("wishlist_items")
      .insert({
        user_id: user.id,
        photocard_id: body.photocard_id,
        max_price: body.max_price ?? null,
        currency: body.currency ?? profile?.currency ?? "USD",
        notify_on_price_drop: body.notify_on_price_drop ?? true,
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "already_in_wishlist" }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json({ id: data.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to add to wishlist";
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

    const body = (await request.json()) as PatchBody;
    if (!body.photocard_id) {
      return NextResponse.json({ error: "photocard_id required" }, { status: 400 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_tier")
      .eq("id", user.id)
      .single();

    const tier = profile?.subscription_tier ?? "free";
    if (!isPremiumTier(tier)) {
      return NextResponse.json({ error: "premium_required" }, { status: 403 });
    }

    const updates: Record<string, unknown> = {};
    if (body.max_price !== undefined) updates.max_price = body.max_price;
    if (body.notify_on_price_drop !== undefined) {
      updates.notify_on_price_drop = body.notify_on_price_drop;
    }

    const { error } = await supabase
      .from("wishlist_items")
      .update(updates)
      .eq("user_id", user.id)
      .eq("photocard_id", body.photocard_id);

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update wishlist";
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
      .from("wishlist_items")
      .delete()
      .eq("user_id", user.id)
      .eq("photocard_id", photocardId);

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to remove from wishlist";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
