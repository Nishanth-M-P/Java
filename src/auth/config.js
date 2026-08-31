/**
 * Auth Module Configuration
 * Reads configuration parameters for Supabase authentication.
 * Never hardcode secret keys or backend credentials here.
 */
export const AUTH_CONFIG = {
  SUPABASE_URL: window?.ENV?.SUPABASE_URL || 'https://mfczperkvphqrxnsmkbt.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: window?.ENV?.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_crgswh2kVG1E2ZRh329Kfw_aYVW5i-v'
};
