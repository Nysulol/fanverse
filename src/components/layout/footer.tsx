import { getTranslations } from "next-intl/server";

export async function Footer() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-16 px-4 pb-8 md:px-6">
      <div className="glass mx-auto flex max-w-5xl flex-col items-center gap-3 rounded-[2rem] px-8 py-10 text-center text-sm text-muted-foreground">
        <p className="font-heading text-lg font-semibold text-foreground">
          Fan<span className="text-brand-pink">Verse</span>
        </p>
        <p className="max-w-sm leading-relaxed">{t("tagline")}</p>
        <p className="text-xs text-muted-foreground/70">
          {t("copyright", { year })}
        </p>
      </div>
    </footer>
  );
}
