import { setRequestLocale, getTranslations } from "next-intl/server";
import { ModulePlaceholder } from "@/components/modules/module-placeholder";
import { Radio } from "lucide-react";

type Props = { params: { locale: string } };

export async function generateMetadata({ params }: Props) {
  const t = await getTranslations({ locale: params.locale, namespace: "modules.streaming" });
  return { title: t("title") };
}

export default async function StreamingPage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations("modules.streaming");
  const common = await getTranslations("modules.common");

  return (
    <ModulePlaceholder
      icon={Radio}
      badge={t("badge")}
      title={t("title")}
      description={t("description")}
      comingSoonLabel={common("comingSoon")}
      backLabel={common("backHome")}
      phase={common("phase2")}
    />
  );
}
