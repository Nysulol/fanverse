import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { PhotocardCard, CollectionStats } from "@/components/photocards/photocard-card";
import { requireUser } from "@/lib/auth/session";
import { getUserCollection } from "@/lib/photocards/queries";
import { computePortfolioValue } from "@/lib/photocards/format";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  params: { locale: string };
};

export async function generateMetadata({ params }: Props) {
  const t = await getTranslations({ locale: params.locale, namespace: "photocards" });
  return { title: t("collectionTitle") };
}

export default async function CollectionPage({ params }: Props) {
  const locale = params.locale as "en" | "fr";
  setRequestLocale(locale);
  const t = await getTranslations("photocards");

  await requireUser(locale, `/${locale}/collection`);
  const { items, context } = await getUserCollection(locale);

  const portfolioValue = computePortfolioValue(items, locale);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-pink">
            {t("hubBadge")}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">
            {t("collectionTitle")}
          </h1>
          <p className="mt-2 text-muted-foreground">{t("collectionSubtitle")}</p>
        </div>
        <Link
          href="/photocards"
          className={cn(
            buttonVariants(),
            "rounded-full bg-brand-pink hover:bg-brand-pink/90"
          )}
        >
          {t("browseCatalog")}
        </Link>
      </div>

      <CollectionStats
        count={items.length}
        limit={context.collectionLimit}
        portfolioValue={portfolioValue}
        canSeePrices={context.canSeePrices}
        tier={context.profile?.subscription_tier ?? "free"}
      />

      <div className="mt-10">
        {items.length === 0 ? (
          <div className="glass rounded-3xl py-16 text-center">
            <p className="text-muted-foreground">{t("emptyCollection")}</p>
            <Link
              href="/photocards"
              className={cn(
                buttonVariants(),
                "mt-6 rounded-full bg-brand-pink hover:bg-brand-pink/90"
              )}
            >
              {t("browseCatalog")}
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <PhotocardCard
                key={item.id}
                card={item.photocard}
                inCollection
                showRemove
                canSeePrices={context.canSeePrices}
                condition={item.condition}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
