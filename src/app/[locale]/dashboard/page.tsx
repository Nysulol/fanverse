import { setRequestLocale, getTranslations } from "next-intl/server";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { LayoutDashboard } from "lucide-react";

type Props = { params: { locale: string } };

export async function generateMetadata({ params }: Props) {
  const t = await getTranslations({ locale: params.locale, namespace: "modules.dashboard" });
  return { title: t("title") };
}

export default async function DashboardPage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations("modules.dashboard");
  const common = await getTranslations("modules.common");

  return (
    <ModulePlaceholder
      icon={LayoutDashboard}
      badge={t("badge")}
      title={t("title")}
      description={t("description")}
      comingSoonLabel={common("comingSoon")}
      backLabel={common("backHome")}
      phase={common("phase3")}
    />
  );
}
