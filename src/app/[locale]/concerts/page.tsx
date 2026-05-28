import { setRequestLocale, getTranslations } from "next-intl/server";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { Ticket } from "lucide-react";

type Props = { params: { locale: string } };

export async function generateMetadata({ params }: Props) {
  const t = await getTranslations({ locale: params.locale, namespace: "modules.concerts" });
  return { title: t("title") };
}

export default async function ConcertsPage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations("modules.concerts");
  const common = await getTranslations("modules.common");

  return (
    <ModulePlaceholder
      icon={Ticket}
      badge={t("badge")}
      title={t("title")}
      description={t("description")}
      comingSoonLabel={common("comingSoon")}
      backLabel={common("backHome")}
      phase={common("phase2")}
    />
  );
}
