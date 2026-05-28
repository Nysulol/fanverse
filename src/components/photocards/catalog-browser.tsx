"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { PhotocardCard } from "@/components/photocards/photocard-card";
import type { Group } from "@/types/database";
import type { ClientPhotocardContext, PhotocardWithRelations } from "@/types/photocards";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  cards: PhotocardWithRelations[];
  groups: Group[];
  context: ClientPhotocardContext;
  initialGroup?: string;
};

export function CatalogBrowser({ cards, groups, context, initialGroup }: Props) {
  const t = useTranslations("photocards");
  const [search, setSearch] = useState("");
  const [groupSlug, setGroupSlug] = useState(initialGroup ?? "all");

  const filtered = useMemo(() => {
    let result = cards;
    if (groupSlug !== "all") {
      result = result.filter((c) => c.group?.slug === groupSlug);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.album?.toLowerCase().includes(q) ||
          c.member?.stage_name?.toLowerCase().includes(q) ||
          c.group?.name.toLowerCase().includes(q)
      );
    }
    return result;
  }, [cards, groupSlug, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="rounded-2xl border-white/10 bg-white/[0.04] pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterPill
            active={groupSlug === "all"}
            onClick={() => setGroupSlug("all")}
            label={t("allGroups")}
          />
          {groups.map((g) => (
            <FilterPill
              key={g.id}
              active={groupSlug === g.slug}
              onClick={() => setGroupSlug(g.slug)}
              label={g.name}
            />
          ))}
        </div>
      </div>

      {context.profile && (
        <p className="text-sm text-muted-foreground">
          {context.collectionLimit === null
            ? t("collectionProgressUnlimited", { count: context.collectionCount })
            : t("collectionProgress", {
                count: context.collectionCount,
                limit: context.collectionLimit,
              })}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="glass rounded-3xl py-16 text-center text-muted-foreground">
          {t("noResults")}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((card) => (
            <PhotocardCard
              key={card.id}
              card={card}
              inCollection={context.collectionIds.includes(card.id)}
              inWishlist={context.wishlistIds.includes(card.id)}
              canSeePrices={context.canSeePrices}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-1.5 text-sm transition-all duration-300",
        active
          ? "bg-brand-pink text-white shadow-glow"
          : "border border-white/10 bg-white/[0.04] text-muted-foreground hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}
