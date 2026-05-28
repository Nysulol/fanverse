import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { PhotocardCard, PublicProfileStats } from "@/components/photocards/photocard-card";
import { getPublicProfileBySlug } from "@/lib/profile/queries";
import { User } from "lucide-react";

type Props = {
  params: { locale: string; slug: string };
};

export async function generateMetadata({ params }: Props) {
  const data = await getPublicProfileBySlug(params.slug, params.locale as "en" | "fr");
  if (!data) return { title: "FanVerse" };
  const name = data.profile.display_name ?? data.profile.username ?? params.slug;
  return { title: `${name} — FanVerse` };
}

export default async function PublicProfilePage({ params }: Props) {
  const locale = params.locale as "en" | "fr";
  setRequestLocale(locale);
  const t = await getTranslations("publicProfile");

  const data = await getPublicProfileBySlug(params.slug, locale);
  if (!data) notFound();

  const displayName =
    data.profile.display_name ?? data.profile.username ?? data.profile.public_profile_slug;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 flex flex-col items-center text-center sm:flex-row sm:items-end sm:gap-6 sm:text-left">
        <div className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-brand-pink/20 to-brand-purple/20">
          {data.profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.profile.avatar_url}
              alt=""
              className="size-20 rounded-full object-cover"
            />
          ) : (
            <User className="size-10 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-pink">
            {t("badge")}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">{displayName}</h1>
          {data.profile.public_profile_slug && (
            <p className="mt-1 text-muted-foreground">@{data.profile.public_profile_slug}</p>
          )}
        </div>
        <PublicProfileStats cardCount={data.cardCount} />
      </div>

      {data.items.length === 0 ? (
        <div className="glass rounded-3xl py-16 text-center text-muted-foreground">
          {t("emptyCollection")}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.items.map((item) => (
            <PhotocardCard
              key={item.id}
              card={item.photocard}
              inCollection
              canSeePrices={false}
              readOnly
              condition={item.condition}
            />
          ))}
        </div>
      )}
    </div>
  );
}
