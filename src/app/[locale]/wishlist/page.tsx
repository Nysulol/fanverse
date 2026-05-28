import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { WishlistGrid } from "@/components/wishlist/wishlist-grid";
import { requireUser } from "@/lib/auth/session";
import { getUserWishlist } from "@/lib/photocards/queries";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  params: { locale: string };
};

export async function generateMetadata({ params }: Props) {
  const t = await getTranslations({ locale: params.locale, namespace: "wishlist" });
  return { title: t("title") };
}

export default async function WishlistPage({ params }: Props) {
  const locale = params.locale as "en" | "fr";
  setRequestLocale(locale);
  const t = await getTranslations("wishlist");

  await requireUser(locale, `/${locale}/wishlist`);
  const { items, context } = await getUserWishlist(locale);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-pink">
            {t("badge")}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">{t("title")}</h1>
          <p className="mt-2 text-muted-foreground">{t("subtitle")}</p>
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

      <p className="mb-6 text-sm text-muted-foreground">
        {t("itemCount", { count: items.length })}
      </p>

      <WishlistGrid items={items} canSeePrices={context.canSeePrices} />
    </div>
  );
}
