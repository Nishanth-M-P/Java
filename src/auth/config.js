/**
 * Universal Multi-Environment Auth Configuration Reader
 * Resolves Supabase configuration across Vite, React, Node, and browser window runtimes.
 * Never include secret keys or service role keys in frontend configuration.
 */

// Helper to safely get environment values across bundlers
function getEnvVar(name) {
  // 1. Check Vite import.meta.env
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[name]) {
      return import.meta.env[name];
    }
  } catch (e) {}

  // 2. Check process.env (Node / Webpack / Create React App)
  try {
    if (typeof process !== 'undefined' && process.env && process.env[name]) {
      return process.env[name];
    }
  } catch (e) {}

  // 3. Check browser window global configuration
  try {
    if (typeof window !== 'undefined') {
      if (window.ENV && window.ENV[name]) return window.ENV[name];
      if (window.SUPABASE_CONFIG && window.SUPABASE_CONFIG[name]) return window.SUPABASE_CONFIG[name];
    }
  } catch (e) {}

  return null;
}

// Default public fallbacks
const DEFAULT_URL = 'https://mfczperkvphqrxnsmkbt.supabase.co';
const DEFAULT_KEY = 'sb_publishable_crgswh2kVG1E2ZRh329Kfw_aYVW5i-v';

export const AUTH_CONFIG = {
  SUPABASE_URL: 
    getEnvVar('VITE_SUPABASE_URL') ||
    getEnvVar('SUPABASE_URL') ||
    getEnvVar('REACT_APP_SUPABASE_URL') ||
    DEFAULT_URL,

  SUPABASE_PUBLISHABLE_KEY: 
    getEnvVar('VITE_SUPABASE_ANON_KEY') ||
    getEnvVar('VITE_SUPABASE_PUBLISHABLE_KEY') ||
    getEnvVar('SUPABASE_ANON_KEY') ||
    getEnvVar('SUPABASE_PUBLISHABLE_KEY') ||
    getEnvVar('REACT_APP_SUPABASE_ANON_KEY') ||
    DEFAULT_KEY
};
