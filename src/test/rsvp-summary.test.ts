import { describe, expect, it } from "vitest";
import { summarizeRsvps } from "@/lib/events";

describe("summarizeRsvps", () => {
  it("counts each answer and sums people only for yes", () => {
    expect(summarizeRsvps([
      { status: "yes", guests: 3 }, { status: "yes", guests: 1 },
      { status: "maybe", guests: 2 }, { status: "no", guests: 1 },
    ])).toEqual({ yes: 2, maybe: 1, no: 1, people: 4 });
  });
});
