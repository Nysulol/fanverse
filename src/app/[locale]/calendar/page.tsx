import { setRequestLocale, getTranslations } from "next-intl/server";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { CalendarDays } from "lucide-react";

type Props = { params: { locale: string } };

export async function generateMetadata({ params }: Props) {
  const t = await getTranslations({ locale: params.locale, namespace: "modules.calendar" });
  return { title: t("title") };
}

export default async function CalendarPage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations("modules.calendar");
  const common = await getTranslations("modules.common");

  return (
    <ModulePlaceholder
      icon={CalendarDays}
      badge={t("badge")}
      title={t("title")}
      description={t("description")}
      comingSoonLabel={common("comingSoon")}
      backLabel={common("backHome")}
      phase={common("phase2")}
    />
  );
}
