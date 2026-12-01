import { CalendarDays, MapPin } from "lucide-react";
import { formatEventDate, type TemplateId } from "@/lib/events";
import { cn } from "@/lib/utils";

type Props = {
  template: TemplateId;
  title: string;
  hostName: string;
  description: string;
  location: string;
  startsAt: string;
  className?: string;
};

export function InvitationCard({ template, title, hostName, description, location, startsAt, className }: Props) {
  const date = startsAt ? formatEventDate(startsAt) : "Date to be announced";
  if (template === "modern") {
    return (
      <div className={cn("relative overflow-hidden rounded-2xl bg-modern-bg p-8 text-modern-fg sm:p-12", className)}>
        <div className="absolute -right-16 -top-16 size-56 rounded-full bg-modern-accent/20 blur-2xl" />
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-modern-accent">You're invited</p>
        <h2 className="mt-4 text-balance text-4xl font-bold leading-none tracking-tight sm:text-5xl">{title || "Your event"}</h2>
        {hostName && <p className="mt-4 text-sm text-modern-fg/70">Hosted by {hostName}</p>}
        <div className="mt-8 h-1 w-16 bg-modern-accent" />
        <div className="mt-8 space-y-3 text-sm">
          <p className="flex items-center gap-3"><CalendarDays className="size-4 shrink-0 text-modern-accent" />{date}</p>
          {location && <p className="flex items-center gap-3"><MapPin className="size-4 shrink-0 text-modern-accent" />{location}</p>}
        </div>
        {description && <p className="mt-8 whitespace-pre-line text-base leading-relaxed text-modern-fg/85">{description}</p>}
      </div>
    );
  }
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-3 shadow-sm", className)}>
      <div className="rounded-xl border-2 border-double border-accent/50 px-6 py-12 text-center sm:px-12">
        <p className="font-display text-sm italic text-accent">The pleasure of your company is requested</p>
        <h2 className="mt-5 break-words font-display text-4xl font-semibold text-primary sm:text-5xl">{title || "Your event"}</h2>
        {hostName && <p className="mt-3 text-sm uppercase tracking-[0.2em] text-muted-foreground">hosted by {hostName}</p>}
        <div className="mx-auto my-8 flex items-center justify-center gap-3 text-accent">
          <span className="h-px w-12 bg-accent/50" />✦<span className="h-px w-12 bg-accent/50" />
        </div>
        <p className="font-display text-lg text-foreground">{date}</p>
        {location && <p className="mt-1 text-muted-foreground">{location}</p>}
        {description && <p className="mx-auto mt-8 max-w-md whitespace-pre-line leading-relaxed text-foreground/80">{description}</p>}
      </div>
    </div>
  );
}
