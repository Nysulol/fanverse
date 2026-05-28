import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { routing } from "@/i18n/routing";
import { detectLocaleHint } from "@/lib/i18n/locale-hint";
import {
  isLocale,
  LOCALE_CONFIRMED_COOKIE,
  LOCALE_HINT_COOKIE,
  NEXT_LOCALE_COOKIE,
} from "@/lib/i18n/locale-preference";

const intlMiddleware = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/auth")) {
    return updateSession(request, NextResponse.next());
  }

  const confirmed =
    request.cookies.get(LOCALE_CONFIRMED_COOKIE)?.value === "1";
  const preferred = request.cookies.get(NEXT_LOCALE_COOKIE)?.value;

  if (confirmed && isLocale(preferred) && pathname === "/") {
    return updateSession(
      request,
      NextResponse.redirect(new URL(`/${preferred}`, request.url))
    );
  }

  const intlResponse = intlMiddleware(request);

  if (!confirmed) {
    const hint = detectLocaleHint(request);
    intlResponse.cookies.set(LOCALE_HINT_COOKIE, hint, {
      path: "/",
      maxAge: 60 * 60 * 24,
      sameSite: "lax",
    });
  }

  return updateSession(request, intlResponse);
}

export const config = {
  matcher: ["/((?!api|auth|_next|_vercel|.*\\..*).*)"],
};
