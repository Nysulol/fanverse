"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

export function CheckoutBanner() {
  const searchParams = useSearchParams();
  const t = useTranslations("checkout");
  const status = searchParams.get("checkout");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (status === "success" || status === "cancel") {
      setVisible(true);
    }
  }, [status]);

  if (!visible || !status) return null;

  const isSuccess = status === "success";

  return (
    <div
      className={`mx-auto mb-6 flex max-w-5xl items-start justify-between gap-4 rounded-2xl border px-5 py-4 ${
        isSuccess
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-white/10 bg-white/[0.04] text-muted-foreground"
      }`}
    >
      <p className="text-sm">{isSuccess ? t("success") : t("cancel")}</p>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="shrink-0 opacity-70 hover:opacity-100"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
