import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL.startsWith('http') && SUPABASE_ANON_KEY.length > 10);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return cachedClient;
}

/**
 * Silently ensures a device-scoped anonymous Supabase session with zero login UI.
 */
export async function ensureAnonymousUid(): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data: existing } = await client.auth.getSession();
  if (existing.session?.user?.id) {
    return existing.session.user.id;
  }

  const { data, error } = await client.auth.signInAnonymously();
  if (error || !data.user?.id) {
    return null;
  }
  return data.user.id;
}
