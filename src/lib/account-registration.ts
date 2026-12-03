import { z } from "zod";
import { isValidUsername, normalizeUsername } from "@/lib/username";

const registrationSchema = z.object({
  username: z.string().refine(isValidUsername, "Username: 3–20 letters, numbers or _"),
  email: z.email("Enter a valid email address").transform((value) => value.toLowerCase()),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type AuthPort = {
  signUp: (input: {
    email: string;
    password: string;
    options: { emailRedirectTo: string; data: { username: string } };
  }) => PromiseLike<{ data: { session: unknown }; error: { message: string; code?: string | undefined } | null }>;
  signOut: () => PromiseLike<{ error: { message: string } | null }>;
};

export async function registerAccount(
  auth: AuthPort,
  input: { username: string; email: string; password: string },
  origin: string,
) {
  const parsed = registrationSchema.safeParse({ ...input, email: input.email.trim() });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Check the form");
  const { data, error } = await auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${origin}/auth`, data: { username: normalizeUsername(parsed.data.username) } },
  });
  if (error) throw error;
  // Never claim a confirmation was sent when the provider auto-confirms accounts.
  if (data.session) {
    const { error: signOutError } = await auth.signOut();
    if (signOutError) throw signOutError;
    return { status: "confirmation-disabled" as const, email: parsed.data.email };
  }
  return { status: "confirmation-required" as const, email: parsed.data.email };
}