import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function Header() {
  const t = await getTranslations("nav");

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 md:px-6">
      <div className="glass mx-auto flex h-[3.75rem] max-w-6xl items-center justify-between rounded-full px-3 pl-5 shadow-soft md:px-4 md:pl-6">
        <Link
          href="/"
          className="font-heading text-lg font-bold tracking-tight transition-opacity duration-300 hover:opacity-80 md:text-xl"
        >
          Fan<span className="text-brand-pink">Verse</span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex">
          <Link href="/photocards" className="nav-pill">
            {t("photocards")}
          </Link>
          <Link href="/collection" className="nav-pill">
            {t("collection")}
          </Link>
          <Link href="/wishlist" className="nav-pill">
            {t("wishlist")}
          </Link>
          <Link href="/calendar" className="nav-pill">
            {t("calendar")}
          </Link>
          <Link href="/streaming" className="nav-pill">
            {t("streaming")}
          </Link>
          <Link href="/concerts" className="nav-pill">
            {t("concerts")}
          </Link>
          <Link href="/dashboard" className="nav-pill">
            {t("dashboard")}
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <LocaleSwitcher />
          <Link
            href="/settings"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "hidden rounded-full sm:inline-flex"
            )}
          >
            {t("settings")}
          </Link>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ size: "sm" }),
              "rounded-full bg-brand-pink px-4 shadow-glow hover:bg-brand-pink/90"
            )}
          >
            {t("login")}
          </Link>
        </div>
      </div>
    </header>
  );
}
