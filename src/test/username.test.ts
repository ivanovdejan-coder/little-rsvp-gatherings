import { describe, it, expect } from "vitest";
import { isValidUsername, usernameToEmail } from "@/lib/username";

describe("username sign-in", () => {
  it("same username in any case maps to the same account", () => {
    expect(usernameToEmail(" Dejan ")).toBe(usernameToEmail("dejan"));
  });
  it("rejects usernames that are too short or contain spaces", () => {
    expect(isValidUsername("ab")).toBe(false);
    expect(isValidUsername("de jan")).toBe(false);
    expect(isValidUsername("dejan_1")).toBe(true);
  });
});
