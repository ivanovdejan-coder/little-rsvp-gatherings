import { describe, expect, it, vi } from "vitest";
import { registerAccount } from "@/lib/account-registration";

const input = { username: "PartyHost", email: " Host@example.com ", password: "a-safe-test-password" };

describe("email-confirmed registration", () => {
  it("registers a real email and waits for confirmation without a session", async () => {
    const auth = { signUp: vi.fn().mockResolvedValue({ data: { session: null }, error: null }), signOut: vi.fn() };
    await expect(registerAccount(auth, input, "https://gather.example")).resolves.toEqual({ status: "confirmation-required", email: "host@example.com" });
    expect(auth.signUp).toHaveBeenCalledWith({ email: "host@example.com", password: input.password,
      options: { emailRedirectTo: "https://gather.example/auth", data: { username: "partyhost" } } });
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it("signs out an auto-confirmed registration and does not claim confirmation was sent", async () => {
    const auth = { signUp: vi.fn().mockResolvedValue({ data: { session: { access_token: "test-only" } }, error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }) };
    await expect(registerAccount(auth, input, "https://gather.example")).resolves.toMatchObject({ status: "confirmation-disabled" });
    expect(auth.signOut).toHaveBeenCalledOnce();
  });

  it("rejects registration without a real email", async () => {
    const auth = { signUp: vi.fn(), signOut: vi.fn() };
    await expect(registerAccount(auth, { ...input, email: "host" }, "https://gather.example")).rejects.toThrow();
    expect(auth.signUp).not.toHaveBeenCalled();
  });
});