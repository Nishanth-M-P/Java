/**
 * Centralized Supabase Client Singleton with API Key Validation & Explicit Global Headers
 * Ensures all authentication, REST, and database requests carry the required `apikey` header.
 */
import { AUTH_CONFIG } from './config.js';

let clientInstance = null;

export function getSupabaseClient() {
  if (clientInstance) return clientInstance;

  // 1. Verify Supabase SDK is available
  if (!window.supabase) {
    throw new Error(
      '[Supabase Error] @supabase/supabase-js SDK library is not loaded. Ensure script is included.'
    );
  }

  const url = AUTH_CONFIG.SUPABASE_URL;
  const key = AUTH_CONFIG.SUPABASE_PUBLISHABLE_KEY;

  // 2. Strict API Key & URL Validation
  if (!url || typeof url !== 'string' || url.trim() === '' || url === 'undefined') {
    throw new Error(
      '[Supabase Configuration Error] SUPABASE_URL is missing or invalid. Check environment variable VITE_SUPABASE_URL.'
    );
  }

  if (!key || typeof key !== 'string' || key.trim() === '' || key === 'undefined') {
    throw new Error(
      '[Supabase Configuration Error] VITE_SUPABASE_ANON_KEY / SUPABASE_PUBLISHABLE_KEY is missing or invalid. Check environment variable VITE_SUPABASE_ANON_KEY.'
    );
  }

  const cleanUrl = url.trim();
  const cleanKey = key.trim();

  console.log('✅ [AUTH] Initializing Supabase Client Singleton with verified URL and API Key.');

  // 3. Create Client Instance with explicit global apikey header to prevent missing apikey errors
  clientInstance = window.supabase.createClient(cleanUrl, cleanKey, {
    global: {
      headers: {
        'apikey': cleanKey
      }
    },
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  return clientInstance;
}

export const supabase = getSupabaseClient();
