import type { NextRequest } from "next/server";
import type { Locale } from "@/i18n/routing";

const FRENCH_COUNTRIES = new Set([
  "FR",
  "BE",
  "CH",
  "LU",
  "MC",
  "SN",
  "CI",
  "CM",
  "CD",
  "MG",
  "ML",
  "NE",
  "BF",
  "BJ",
  "TG",
  "GA",
  "CG",
  "TD",
  "CF",
  "GN",
  "RW",
  "BI",
  "DJ",
  "KM",
  "HT",
  "MU",
  "SC",
  "VU",
  "NC",
  "PF",
  "WF",
  "PM",
  "RE",
  "GP",
  "MQ",
  "GF",
  "YT",
]);

function countryFromRequest(request: NextRequest): string | null {
  return (
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    request.headers.get("x-country-code") ??
    null
  )?.toUpperCase() ?? null;
}

function localeFromAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null;
  const primary = header.split(",")[0]?.trim().toLowerCase() ?? "";
  if (primary.startsWith("fr")) return "fr";
  if (primary.startsWith("en")) return "en";
  return null;
}

/** Suggest a locale from IP country or browser language — never auto-applies without user consent. */
export function detectLocaleHint(request: NextRequest): Locale {
  const country = countryFromRequest(request);
  if (country && FRENCH_COUNTRIES.has(country)) return "fr";

  const fromBrowser = localeFromAcceptLanguage(request.headers.get("accept-language"));
  if (fromBrowser) return fromBrowser;

  return "en";
}
