const LOCALE_PATH = /^\/(en|fr)(\/|$)/;

export function sanitizeNextPath(next: string | null, locale: string): string {
  if (next && LOCALE_PATH.test(next)) return next;
  return `/${locale}`;
}
