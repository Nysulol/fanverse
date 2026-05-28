import { cookies } from "next/headers";
import { LanguageGate } from "@/components/landing/language-gate";
import {
  isLocale,
  LOCALE_CONFIRMED_COOKIE,
  LOCALE_HINT_COOKIE,
} from "@/lib/i18n/locale-preference";
import type { Locale } from "@/i18n/routing";

type Props = {
  locale: Locale;
};

export function LanguageGateWrapper({ locale }: Props) {
  const cookieStore = cookies();
  const confirmed = cookieStore.get(LOCALE_CONFIRMED_COOKIE)?.value === "1";

  if (confirmed) return null;

  const hintRaw = cookieStore.get(LOCALE_HINT_COOKIE)?.value;
  const suggestedLocale: Locale = isLocale(hintRaw) ? hintRaw : "en";

  return <LanguageGate suggestedLocale={suggestedLocale} currentLocale={locale} />;
}
