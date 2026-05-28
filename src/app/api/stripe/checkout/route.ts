import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error: "Stripe not configured",
      message: "Add STRIPE_SECRET_KEY and price IDs to .env.local",
    },
    { status: 503 }
  );
}
