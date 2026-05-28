import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildPhotocardSearchQuery,
  searchPhotocardPrice,
} from "@/lib/ebay/client";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || secret !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data: photocards, error } = await supabase
    .from("photocards")
    .select("id, album, group:groups(name), member:members(stage_name, name)")
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let scraped = 0;

  for (const card of photocards ?? []) {
    const groupRaw = card.group as { name: string } | { name: string }[] | null;
    const memberRaw = card.member as
      | { stage_name: string | null; name: string }
      | { stage_name: string | null; name: string }[]
      | null;
    const group = Array.isArray(groupRaw) ? groupRaw[0] : groupRaw;
    const member = Array.isArray(memberRaw) ? memberRaw[0] : memberRaw;
    if (!group) continue;

    const query = buildPhotocardSearchQuery(
      group.name,
      member?.stage_name ?? member?.name ?? null,
      card.album
    );

    for (const marketplace of ["ebay_us", "ebay_fr"] as const) {
      const result = await searchPhotocardPrice(query, marketplace);
      if (!result) continue;

      await supabase.from("photocard_prices").insert({
        photocard_id: card.id,
        marketplace,
        price: result.price,
        currency: result.currency,
        listing_url: result.listingUrl,
      });
      scraped++;
    }
  }

  return NextResponse.json({ scraped, message: scraped ? "ok" : "no_ebay_keys" });
}
