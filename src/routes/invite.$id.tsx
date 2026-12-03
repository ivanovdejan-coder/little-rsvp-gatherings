import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader } from "@/components/SiteHeader";
import { InvitationCard } from "@/components/InvitationCard";
import type { TemplateId } from "@/lib/events";

export const Route = createFileRoute("/invite/$id")({
  ssr: false,
  head: () => ({ meta: [
    { title: "You're invited — Gather" },
    { name: "description", content: "View your Gather invitation and reply to the host." },
    { property: "og:title", content: "You're invited — Gather" },
    { property: "og:description", content: "View your invitation and let the host know whether you're coming." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: InvitePage,
});

const schema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  status: z.enum(["yes", "no", "maybe"]),
  guests: z.number().int().min(1).max(20),
});

const OPTIONS = [
  { value: "yes", label: "Going" },
  { value: "maybe", label: "Maybe" },
  { value: "no", label: "Can't go" },
] as const;

function InvitePage() {
  const { id } = Route.useParams();
  const [form, setForm] = useState<{ name: string; status: "yes" | "no" | "maybe"; guests: number }>({ name: "", status: "yes", guests: 1 });
  const [sent, setSent] = useState(false);

  const event = useQuery({
    queryKey: ["invite", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("id,title,host_name,description,location,starts_at,template").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const rsvp = useMutation({
    mutationFn: async (v: z.infer<typeof schema>) => {
      const { error } = await supabase.from("rsvps").insert({ event_id: id, name: v.name, status: v.status, guests: v.status === "no" ? 1 : v.guests });
      if (error) throw error;
    },
    onSuccess: () => setSent(true),
    onError: () => toast.error("Couldn't send your reply. Please try again."),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "Check the form"); return; }
    rsvp.mutate(r.data);
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-12">
        {event.isLoading && <p className="text-muted-foreground">Loading…</p>}
        {event.isError && <p className="text-muted-foreground">This invitation couldn't be loaded right now. Please try again later.</p>}
        {event.isSuccess && !event.data && (
          <div className="text-center"><h1 className="font-display text-3xl font-semibold text-primary">Invitation not found</h1>
            <p className="mt-2 text-muted-foreground">This invitation doesn't exist or isn't shared publicly.</p></div>
        )}
        {event.data && (
          <>
            <InvitationCard template={(event.data.template as TemplateId) ?? "classic"} title={event.data.title} hostName={event.data.host_name}
              description={event.data.description} location={event.data.location} startsAt={event.data.starts_at} />
            <section className="mt-10 rounded-2xl border border-border bg-card p-6">
              {sent ? (
                <div className="text-center"><h2 className="font-display text-2xl font-semibold text-primary">Thanks, {form.name.trim()}!</h2>
                  <p className="mt-2 text-muted-foreground">Your reply has been sent to the host.</p></div>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-primary">Will you come?</h2>
                  <div className="space-y-1.5"><Label htmlFor="name">Your name</Label>
                    <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Your answer">
                    {OPTIONS.map((o) => (
                      <Button key={o.value} type="button" role="radio" aria-checked={form.status === o.value}
                        variant={form.status === o.value ? "default" : "outline"} onClick={() => setForm({ ...form, status: o.value })}>{o.label}</Button>
                    ))}
                  </div>
                  {form.status !== "no" && (
                    <div className="space-y-1.5"><Label htmlFor="guests">Number of people (including you)</Label>
                      <Input id="guests" type="number" min={1} max={20} value={form.guests}
                        onChange={(e) => setForm({ ...form, guests: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })} /></div>
                  )}
                  <Button type="submit" className="w-full" disabled={rsvp.isPending}>Send reply</Button>
                </form>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
