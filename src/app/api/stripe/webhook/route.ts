import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error: "Stripe webhook not configured",
      message: "Add STRIPE_WEBHOOK_SECRET to .env.local",
    },
    { status: 503 }
  );
}
