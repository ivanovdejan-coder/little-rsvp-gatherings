import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader } from "@/components/SiteHeader";
import { isValidUsername, normalizeUsername, usernameToEmail } from "@/lib/username";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — Gather" }, { name: "description", content: "Sign in or create an account with a username." }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidUsername(username)) { toast.error("Username: 3–20 letters, numbers or _"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setBusy(true);
    const email = usernameToEmail(username);
    const { error } = mode === "signup"
      ? await supabase.auth.signUp({ email, password, options: { data: { username: normalizeUsername(username) } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      const msg = /already registered/i.test(error.message) ? "That username is taken"
        : error.code === "weak_password" ? "That password is too common, please choose another"
        : /invalid login/i.test(error.message) ? "Wrong username or password" : "Something went wrong, please try again";
      toast.error(msg); return;
    }
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-sm px-4 py-16">
        <h1 className="font-display text-3xl font-semibold text-primary">{mode === "signin" ? "Sign in" : "Create account"}</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="space-y-1.5"><Label htmlFor="username">Username</Label>
            <Input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <Button type="submit" className="w-full" disabled={busy}>{mode === "signin" ? "Sign in" : "Create account"}</Button>
        </form>
        <button type="button" className="mt-4 text-sm text-muted-foreground underline" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? "No account? Create one" : "Have an account? Sign in"}
        </button>
      </main>
    </div>
  );
}
