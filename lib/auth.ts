// lib/auth.ts
import { supabase } from "./supabase";

/**
 * Ensures there is a logged-in user.
 * Creates an anonymous user if none exists.
 * Safe for web + mobile + static export.
 */
export async function ensureUser() {
  const { data: existing } = await supabase.auth.getUser();

  if (existing.user) {
    return existing.user;
  }

  const { data, error } = await supabase.auth.signInAnonymously();

  if (error) {
    throw error;
  }

  return data.user;
}
