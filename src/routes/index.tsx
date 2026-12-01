import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { InvitationCard } from "@/components/InvitationCard";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gather — Beautiful event invitations with RSVPs" },
      { name: "description", content: "Create your event, choose a template, share a public invitation and see who's coming." },
      { property: "og:title", content: "Gather — Beautiful event invitations with RSVPs" },
      { property: "og:description", content: "Create your event, choose a template, share a public invitation and see who's coming." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const sampleDate = "2026-06-14T18:30:00";

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader>
        <Button asChild><a href="#how">How it works</a></Button>
      </SiteHeader>
      <main className="mx-auto grid max-w-6xl gap-12 px-4 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">Invitations, simplified</p>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] text-primary sm:text-6xl">
            Host the gathering. <em className="text-accent">We'll</em> handle the guest list.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">
            Add your event details, pick one of two invitation styles, and share a link. Guests reply in seconds — you see exactly who's coming.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><a href="#how">See how it works</a></Button>
          </div>
          <ol id="how" className="mt-12 grid gap-4 text-sm sm:grid-cols-3">
            {["Add event details", "Choose a template", "Share & track RSVPs"].map((t, i) => (
              <li key={t} className="rounded-xl border border-border bg-card p-4">
                <span className="font-display text-2xl text-accent">0{i + 1}</span>
                <p className="mt-1 font-medium">{t}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="relative">
          <InvitationCard template="classic" title="Ana & Marko" hostName="the Petrov family" location="Villa Rosa, Lake Ohrid"
            description="Join us for an evening of dinner, dancing and celebration." startsAt={sampleDate} className="rotate-[-2deg]" />
          <InvitationCard template="modern" title="Launch Night" hostName="Studio North" location="Warehouse 9" description=""
            startsAt={sampleDate} className="absolute -bottom-10 -right-2 hidden w-72 rotate-[4deg] scale-90 shadow-xl sm:block" />
        </div>
      </main>
    </div>
  );
}
