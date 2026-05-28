import type { Locale } from "@/i18n/routing";

/** User explicitly chose a language (language gate or switcher). */
export const LOCALE_CONFIRMED_COOKIE = "fanverse_locale_confirmed";

/** Geo / browser hint for the language gate (not a final choice). */
export const LOCALE_HINT_COOKIE = "fanverse_locale_hint";

/** next-intl locale cookie — kept in sync when the user picks a language. */
export const NEXT_LOCALE_COOKIE = "NEXT_LOCALE";

export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "fr";
}
