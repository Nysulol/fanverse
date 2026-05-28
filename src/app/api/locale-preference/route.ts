import { NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import {
  isLocale,
  LOCALE_CONFIRMED_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  NEXT_LOCALE_COOKIE,
} from "@/lib/i18n/locale-preference";

export const runtime = "nodejs";

type Body = { locale?: string };

export async function POST(request: Request) {
  const body = (await request.json()) as Body;

  if (!isLocale(body.locale) || !routing.locales.includes(body.locale)) {
    return NextResponse.json({ error: "invalid_locale" }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true, locale: body.locale });

  response.cookies.set(LOCALE_CONFIRMED_COOKIE, "1", {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
  });

  response.cookies.set(NEXT_LOCALE_COOKIE, body.locale, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
  });

  return response;
}
