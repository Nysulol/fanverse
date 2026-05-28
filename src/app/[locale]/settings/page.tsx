import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { ProfileSettingsForm } from "@/components/profile/profile-settings-form";
import { requireUser } from "@/lib/auth/session";
import { ensureProfile } from "@/lib/profile/ensure-profile";

type Props = {
  params: { locale: string };
};

export async function generateMetadata({ params }: Props) {
  const t = await getTranslations({ locale: params.locale, namespace: "settings" });
  return { title: t("title") };
}

export default async function SettingsPage({ params }: Props) {
  const locale = params.locale as "en" | "fr";
  setRequestLocale(locale);
  const t = await getTranslations("settings");

  const user = await requireUser(locale, `/${locale}/settings`);
  const profile = await ensureProfile(user);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-pink">
          {t("badge")}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">{t("title")}</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">{t("subtitle")}</p>
      </div>

      <ProfileSettingsForm profile={profile} />
    </div>
  );
}
