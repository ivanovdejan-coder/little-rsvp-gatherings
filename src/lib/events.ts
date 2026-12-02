export type TemplateId = "classic" | "modern";

export function formatEventDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export type RsvpLike = { status: string; guests: number };

/** Counts replies; "people" sums the party size of everyone who said yes. */
export function summarizeRsvps(rsvps: RsvpLike[]) {
  const s = { yes: 0, maybe: 0, no: 0, people: 0 };
  for (const r of rsvps) {
    if (r.status === "yes") { s.yes++; s.people += r.guests; }
    else if (r.status === "maybe") s.maybe++;
    else if (r.status === "no") s.no++;
  }
  return s;
}
