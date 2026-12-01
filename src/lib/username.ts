// Accounts sign in with a username only; Supabase Auth needs an email, so we derive a synthetic one.
export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

export function normalizeUsername(raw: string) {
  return raw.trim().toLowerCase();
}

export function isValidUsername(raw: string) {
  return USERNAME_PATTERN.test(normalizeUsername(raw));
}

export function usernameToEmail(raw: string) {
  return `${normalizeUsername(raw)}@users.gather.app`;
}
