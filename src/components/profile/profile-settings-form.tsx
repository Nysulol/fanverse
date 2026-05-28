"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeSlug } from "@/lib/profile/slug";
import type { Profile } from "@/types/database";
import { Check, Copy, ExternalLink, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Props = {
  profile: Profile;
};

export function ProfileSettingsForm({ profile }: Props) {
  const t = useTranslations("settings");
  const locale = useLocale();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    display_name: profile.display_name ?? "",
    username: profile.username ?? "",
    public_profile_slug: profile.public_profile_slug ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const publicUrl = form.public_profile_slug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/${locale}/u/${form.public_profile_slug}`
    : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);

    try {
      const slug = form.public_profile_slug.trim()
        ? normalizeSlug(form.public_profile_slug)
        : null;

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: form.display_name || null,
          username: form.username || null,
          public_profile_slug: slug,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.error === "invalid_slug") setError(t("errorInvalidSlug"));
        else if (data.error === "slug_taken") setError(t("errorSlugTaken"));
        else if (data.error === "username_taken") setError(t("errorUsernameTaken"));
        else setError(t("errorGeneric"));
        return;
      }

      setForm({
        display_name: data.profile.display_name ?? "",
        username: data.profile.username ?? "",
        public_profile_slug: data.profile.public_profile_slug ?? "",
      });
      setSaved(true);
      router.refresh();
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!publicUrl) return;
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="glass max-w-lg space-y-6 rounded-3xl p-6">
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="display_name">
          {t("displayName")}
        </label>
        <Input
          id="display_name"
          value={form.display_name}
          onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
          className="rounded-2xl border-white/10 bg-white/[0.04]"
          placeholder={t("displayNamePlaceholder")}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="username">
          {t("username")}
        </label>
        <Input
          id="username"
          value={form.username}
          onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
          className="rounded-2xl border-white/10 bg-white/[0.04]"
          placeholder={t("usernamePlaceholder")}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="slug">
          {t("publicSlug")}
        </label>
        <Input
          id="slug"
          value={form.public_profile_slug}
          onChange={(e) => setForm((f) => ({ ...f, public_profile_slug: e.target.value }))}
          className="rounded-2xl border-white/10 bg-white/[0.04]"
          placeholder={t("publicSlugPlaceholder")}
        />
        <p className="text-xs text-muted-foreground">{t("publicSlugHint")}</p>
      </div>

      {publicUrl && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3">
          <span className="flex-1 truncate text-xs text-brand-cyan">{publicUrl}</span>
          <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => void copyLink()}>
            {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
          </Button>
          <Link href={`/u/${form.public_profile_slug}`} className="inline-flex">
            <Button type="button" variant="outline" size="sm" className="rounded-full">
              <ExternalLink className="size-3" />
            </Button>
          </Link>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
      {saved && <p className="text-sm text-brand-cyan">{t("saved")}</p>}

      <Button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-brand-pink hover:bg-brand-pink/90"
      >
        {loading ? <Loader2 className="animate-spin" /> : t("save")}
      </Button>
    </form>
  );
}
