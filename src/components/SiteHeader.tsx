import { Link } from "@tanstack/react-router";

export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="border-b border-border/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="font-display text-2xl font-semibold text-primary">Gather<span className="text-accent">.</span></Link>
        <div className="flex items-center gap-2">{children}</div>
      </div>
    </header>
  );
}
