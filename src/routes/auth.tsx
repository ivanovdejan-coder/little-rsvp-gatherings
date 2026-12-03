import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader } from "@/components/SiteHeader";
import { isValidUsername, usernameToEmail } from "@/lib/username";
import { registerAccount } from "@/lib/account-registration";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Sign in or register — Gather" },
    { name: "description", content: "Create a Gather account with email confirmation or sign in to manage invitations." },
    { property: "og:title", content: "Sign in or register — Gather" },
    { property: "og:description", content: "Confirm your email and manage your Gather invitations." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [configurationMissing, setConfigurationMissing] = useState(false);

  useEffect(() => {
    // A confirmation link returns here; validate its session with Auth before proceeding.
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) void navigate({ to: "/dashboard", replace: true });
    });
    return () => { active = false; };
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (mode === "signin" && !username.includes("@") && !isValidUsername(username)) {
      toast.error("Enter your email or existing username"); return;
    }
    setBusy(true);
    setConfigurationMissing(false);
    try {
      if (mode === "signup") {
        const result = await registerAccount(supabase.auth, { username, email, password }, window.location.origin);
        setPassword("");
        if (result.status === "confirmation-disabled") { setConfigurationMissing(true); return; }
        setPendingEmail(result.email);
        return;
      }
      const credential = username.includes("@") ? username.trim().toLowerCase() : usernameToEmail(username);
      const { error } = await supabase.auth.signInWithPassword({ email: credential, password });
      if (error) throw error;
      await navigate({ to: "/dashboard" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong, please try again";
      const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
      toast.error(code === "email_not_confirmed" ? "Confirm your email before signing in"
        : code === "weak_password" ? "That password is too common, please choose another"
        : /invalid login/i.test(message) ? "Wrong email, username or password"
        : /already registered|database error saving/i.test(message) ? "Couldn't create this account. Try a different username or sign in."
        : message);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email: pendingEmail,
        options: { emailRedirectTo: `${window.location.origin}/auth` } });
      if (error) throw error;
      toast.success("Confirmation requested. Check your inbox and spam folder.");
    } catch { toast.error("Couldn't resend confirmation. Please try again later."); }
    finally { setBusy(false); }
  }

  function switchMode() {
    if (pendingEmail) setUsername(pendingEmail);
    else setUsername("");
    setPendingEmail(""); setPassword(""); setConfigurationMissing(false);
    setMode(mode === "signin" ? "signup" : "signin");
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-sm px-4 py-16">
        <h1 className="font-display text-3xl font-semibold text-primary">{pendingEmail ? "Check your email" : mode === "signin" ? "Sign in" : "Create account"}</h1>
        {pendingEmail ? (
          <section className="mt-6 space-y-4" aria-live="polite">
            <p className="break-words text-muted-foreground">Check <strong>{pendingEmail}</strong> for a confirmation link. Confirm your email before signing in.</p>
            <p className="text-sm text-muted-foreground">If it hasn't arrived, check your spam folder. If you already have an account, sign in instead.</p>
            <Button className="w-full" variant="outline" disabled={busy} onClick={resend}>Resend confirmation</Button>
          </section>
        ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          {configurationMissing && <p role="alert" className="text-sm text-destructive">Email confirmation isn't enabled yet. Registration cannot send confirmation until the site owner enables it.</p>}
          <div className="space-y-1.5"><Label htmlFor="username">{mode === "signup" ? "Username" : "Email or existing username"}</Label>
            <Input id="username" required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
          {mode === "signup" && <div className="space-y-1.5"><Label htmlFor="email">Email</Label>
            <Input id="email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>}
          <div className="space-y-1.5"><Label htmlFor="password">Password</Label>
            <Input id="password" required type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <Button type="submit" className="w-full" disabled={busy}>{mode === "signin" ? "Sign in" : "Create account"}</Button>
        </form>
        )}
        <Button type="button" variant="link" className="mt-4 px-0 text-sm text-muted-foreground" onClick={switchMode}>
          {mode === "signin" ? "No account? Create one" : "Have an account? Sign in"}
        </Button>
      </main>
    </div>
  );
}
