import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader } from "@/components/SiteHeader";
import { formatEventDate, summarizeRsvps } from "@/lib/events";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [
    { title: "My invitations — Gather" },
    { name: "description", content: "Manage your Gather invitations and guest responses." },
    { property: "og:title", content: "My invitations — Gather" },
    { property: "og:description", content: "Manage event invitations and see who's coming." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Dashboard,
});

const schema = z.object({
  host_name: z.string().trim().min(1, "Enter your name").max(100),
  title: z.string().trim().min(1, "Enter a title").max(150),
  date: z.string().min(1, "Pick a date"),
});

function Dashboard() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [form, setForm] = useState({ host_name: "", title: "", date: "" });

  const events = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await supabase.from("events").select("id,title,host_name,starts_at,is_public,rsvps(status,guests)").order("starts_at");
      if (error) throw error;
      return data;
    },
  });

  const create = useMutation({
    mutationFn: async (v: z.infer<typeof schema>) => {
      const { error } = await supabase.from("events").insert({ title: v.title, host_name: v.host_name, starts_at: new Date(v.date).toISOString() });
      if (error) throw error;
    },
    onSuccess: () => { setForm({ host_name: "", title: "", date: "" }); qc.invalidateQueries({ queryKey: ["events"] }); toast.success("Invitation created"); },
    onError: () => toast.error("Couldn't save the invitation"),
  });

  const share = useMutation({
    mutationFn: async (v: { id: string; is_public: boolean }) => {
      const { error } = await supabase.from("events").update({ is_public: v.is_public }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: (_d, v) => { qc.invalidateQueries({ queryKey: ["events"] }); toast.success(v.is_public ? "Invitation is now public" : "Invitation is private again"); },
    onError: () => toast.error("Couldn't change sharing"),
  });

  function copyLink(id: string) {
    navigator.clipboard.writeText(`${window.location.origin}/invite/${id}`).then(() => toast.success("Link copied"), () => toast.error("Couldn't copy the link"));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "Check the form"); return; }
    create.mutate(r.data);
  }

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader><Button variant="outline" onClick={signOut}>Sign out</Button></SiteHeader>
      <main className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-[320px_1fr]">
        <form onSubmit={submit} className="space-y-4">
          <h1 className="font-display text-2xl font-semibold text-primary">New invitation</h1>
          <div className="space-y-1.5"><Label htmlFor="host">Your name</Label>
            <Input id="host" value={form.host_name} onChange={(e) => setForm({ ...form, host_name: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="title">Title</Label>
            <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="date">Date</Label>
            <Input id="date" type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          <Button type="submit" className="w-full" disabled={create.isPending}>Create invitation</Button>
        </form>
        <section>
          <h2 className="font-display text-2xl font-semibold text-primary">My invitations</h2>
          {events.isLoading && <p className="mt-4 text-muted-foreground">Loading…</p>}
          {events.data?.length === 0 && <p className="mt-4 text-muted-foreground">No invitations yet.</p>}
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {events.data?.map((ev) => (
              <li key={ev.id} className="rounded-xl border border-border bg-card p-6 text-center">
                <p className="text-xs uppercase tracking-widest text-accent">You're invited</p>
                <h3 className="mt-2 break-words font-display text-2xl font-semibold">{ev.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">hosted by {ev.host_name}</p>
                <p className="mt-3 text-sm">{formatEventDate(ev.starts_at)}</p>
                {(() => { const c = summarizeRsvps(ev.rsvps ?? []); return (
                  <div className="mt-4 grid grid-cols-3 gap-2 text-sm" aria-label="Replies">
                    <div className="rounded-lg bg-muted p-2"><p className="text-lg font-semibold">{c.yes}</p><p className="text-muted-foreground">Going</p></div>
                    <div className="rounded-lg bg-muted p-2"><p className="text-lg font-semibold">{c.maybe}</p><p className="text-muted-foreground">Maybe</p></div>
                    <div className="rounded-lg bg-muted p-2"><p className="text-lg font-semibold">{c.no}</p><p className="text-muted-foreground">Can't go</p></div>
                    <p className="col-span-3 text-muted-foreground">{c.people} {c.people === 1 ? "person" : "people"} coming in total</p>
                  </div>); })()}
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button size="sm" variant={ev.is_public ? "outline" : "default"} disabled={share.isPending}
                    onClick={() => share.mutate({ id: ev.id, is_public: !ev.is_public })}>{ev.is_public ? "Make private" : "Share publicly"}</Button>
                  {ev.is_public && <Button size="sm" variant="outline" onClick={() => copyLink(ev.id)}>Copy link</Button>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
