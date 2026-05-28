"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-heading text-6xl font-bold">404</h1>
      <p className="max-w-md text-muted-foreground">{t("description")}</p>
      <Link href="/" className={cn(buttonVariants(), "rounded-full")}>
        {t("backHome")}
      </Link>
    </div>
  );
}
