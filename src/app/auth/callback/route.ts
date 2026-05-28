import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { isLocale, NEXT_LOCALE_COOKIE } from "@/lib/i18n/locale-preference";
import { routing } from "@/i18n/routing";

const LOCALE_PATH = /^\/(en|fr)(\/|$)/;

function localeFromNext(next: string): string {
  const match = next.match(/^\/(en|fr)/);
  return match?.[1] ?? routing.defaultLocale;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");
  const cookieStore = cookies();
  const preferred = cookieStore.get(NEXT_LOCALE_COOKIE)?.value;
  const defaultNext =
    nextParam && LOCALE_PATH.test(nextParam)
      ? nextParam
      : `/${isLocale(preferred) ? preferred : routing.defaultLocale}`;
  const next = defaultNext;

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  const locale = localeFromNext(next);
  return NextResponse.redirect(`${origin}/${locale}/login?error=auth`);
}
