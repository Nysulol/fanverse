import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { Button } from "@/components/ui/button";

export async function Header() {
  const t = await getTranslations("nav");

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 md:px-6">
      <div className="glass mx-auto flex h-[3.75rem] max-w-5xl items-center justify-between rounded-full px-3 pl-5 shadow-soft md:px-4 md:pl-6">
        <Link
          href="/"
          className="font-heading text-lg font-bold tracking-tight transition-opacity duration-300 hover:opacity-80 md:text-xl"
        >
          Fan<span className="text-brand-pink">Verse</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/#modules" className="nav-pill">
            {t("photocards")}
          </Link>
          <Link href="/#modules" className="nav-pill">
            {t("streaming")}
          </Link>
          <Link href="/#modules" className="nav-pill">
            {t("concerts")}
          </Link>
          <Link href="/#pricing" className="nav-pill">
            {t("pricing")}
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <LocaleSwitcher />
          <Button
            variant="ghost"
            size="sm"
            className="hidden rounded-full sm:inline-flex"
          >
            {t("login")}
          </Button>
          <Button
            size="sm"
            className="rounded-full bg-brand-pink px-4 shadow-glow hover:bg-brand-pink/90"
          >
            {t("signup")}
          </Button>
        </div>
      </div>
    </header>
  );
}
