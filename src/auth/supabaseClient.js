/**
 * Centralized Supabase Client Singleton with API Key Validation
 * Ensures all authentication requests carry the valid public/anon API key header.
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
      '[Supabase Configuration Error] SUPABASE_URL is missing or invalid. Check your environment variables (e.g. VITE_SUPABASE_URL or SUPABASE_URL).'
    );
  }

  if (!key || typeof key !== 'string' || key.trim() === '' || key === 'undefined') {
    throw new Error(
      '[Supabase Configuration Error] SUPABASE_PUBLISHABLE_KEY / SUPABASE_ANON_KEY is missing or invalid. Check your environment variables (e.g. VITE_SUPABASE_ANON_KEY or SUPABASE_PUBLISHABLE_KEY).'
    );
  }

  console.log('✅ [AUTH] Initializing Supabase Client Singleton with valid URL and Public API Key.');

  // 3. Create Client Instance with verified public key
  clientInstance = window.supabase.createClient(url.trim(), key.trim());

  return clientInstance;
}

export const supabase = getSupabaseClient();
