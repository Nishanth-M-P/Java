/**
 * Standalone Reusable Supabase Authentication Module Entry Point
 * Copy the `src/auth/` directory into any web project to add full auth capabilities.
 */

export { AUTH_CONFIG } from './config.js';
export { supabase, getSupabaseClient } from './supabaseClient.js';
export { authService, authService as auth } from './authService.js';
export { authGuard } from './authGuard.js';
export { AUTH_ERROR_CODES, normalizeAuthError } from './authErrors.js';
