import { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Props = {
  icon: LucideIcon;
  badge: string;
  title: string;
  description: string;
  comingSoonLabel: string;
  backLabel: string;
  phase?: string;
};

export function ModulePlaceholder({
  icon: Icon,
  badge,
  title,
  description,
  comingSoonLabel,
  backLabel,
  phase,
}: Props) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16 text-center">
      <div className="glass mx-auto flex size-20 items-center justify-center rounded-3xl">
        <Icon className="size-10 text-brand-pink" />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-brand-pink">
        {badge}
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">{title}</h1>
      <p className="mt-4 text-muted-foreground">{description}</p>
      <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-brand-purple/30 bg-brand-purple/10 px-4 py-2 text-sm text-brand-purple">
        {comingSoonLabel}
        {phase && <span className="text-muted-foreground">· {phase}</span>}
      </div>
      <Link
        href="/"
        className={cn(buttonVariants({ variant: "outline" }), "mt-10 rounded-full")}
      >
        {backLabel}
      </Link>
    </div>
  );
}
