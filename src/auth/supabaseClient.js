/**
 * Centralized Supabase Client Singleton
 * Prevents multiple initializations across application components.
 */
import { AUTH_CONFIG } from './config.js';

let clientInstance = null;

export function getSupabaseClient() {
  if (clientInstance) return clientInstance;

  if (!window.supabase) {
    throw new Error(
      'Supabase SDK (@supabase/supabase-js) is not loaded. Ensure the library script is present.'
    );
  }

  clientInstance = window.supabase.createClient(
    AUTH_CONFIG.SUPABASE_URL,
    AUTH_CONFIG.SUPABASE_PUBLISHABLE_KEY
  );

  return clientInstance;
}

export const supabase = getSupabaseClient();
