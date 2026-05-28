import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { CatalogBrowser } from "@/components/photocards/catalog-browser";
import { getCatalogPhotocards, getGroups } from "@/lib/photocards/queries";
import { toClientContext } from "@/types/photocards";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  params: { locale: string };
  searchParams: { group?: string };
};

export async function generateMetadata({ params }: Props) {
  const t = await getTranslations({ locale: params.locale, namespace: "photocards" });
  return { title: t("catalogTitle") };
}

export default async function PhotocardsPage({ params, searchParams }: Props) {
  const locale = params.locale as "en" | "fr";
  setRequestLocale(locale);
  const t = await getTranslations("photocards");

  const [groups, { cards, context }] = await Promise.all([
    getGroups(),
    getCatalogPhotocards(locale, { groupSlug: searchParams.group }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-pink">
            {t("hubBadge")}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">
            {t("catalogTitle")}
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">{t("catalogSubtitle")}</p>
        </div>
        <Link
          href="/collection"
          className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}
        >
          {t("viewCollection")}
        </Link>
      </div>

      <CatalogBrowser
        cards={cards}
        groups={groups}
        context={toClientContext(context)}
        initialGroup={searchParams.group}
      />
    </div>
  );
}
