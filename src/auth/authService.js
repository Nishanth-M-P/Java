/**
 * Reusable Authentication Service with Request Counting & In-Flight Locks
 * Framework-independent API layer abstracting Supabase Auth SDK.
 * All methods return a predictable standard format:
 * { success: boolean, data: any, error: { code: string, message: string } | null }
 */

import { supabase } from './supabaseClient.js';
import { normalizeAuthError, AUTH_ERROR_CODES } from './authErrors.js';

// Global request counters for diagnostic verification
let signupRequestCount = 0;
let signinRequestCount = 0;

// In-flight request state lock to prevent duplicate concurrent network calls
let isAuthPending = false;
let isListenerRegistered = false;

export const authService = {
  /**
   * Register a new user account
   * @param {string} email 
   * @param {string} password 
   * @param {object} metadata - Custom metadata e.g. { full_name: "John Doe" }
   */
  async signUp(email, password, metadata = {}) {
    if (isAuthPending) {
      console.warn('⚠️ [AUTH] signUp request blocked: An authentication request is already in-flight.');
      return {
        success: false,
        data: null,
        error: {
          code: AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED,
          message: 'An authentication request is already in progress. Please wait a moment.'
        }
      };
    }

    signupRequestCount++;
    isAuthPending = true;

    const requestId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).substring(2, 8);

    console.log(`[AUTH] [ReqID:${requestId}] Signup invocation #${signupRequestCount} for: ${email}`);
    console.log(`[AUTH] [ReqID:${requestId}] Supabase HTTP signup request started...`);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      });

      console.log(`[AUTH] [ReqID:${requestId}] Supabase HTTP signup request finished.`);

      if (error) {
        return { success: false, data: null, error: normalizeAuthError(error) };
      }

      return {
        success: true,
        data: {
          user: data.user,
          session: data.session,
          requiresEmailConfirmation: !data.session && !!data.user
        },
        error: null
      };
    } catch (err) {
      console.error(`❌ [AUTH] [ReqID:${requestId}] Supabase signup exception:`, err);
      return { success: false, data: null, error: normalizeAuthError(err) };
    } finally {
      isAuthPending = false;
    }
  },

  /**
   * Authenticate existing user with email and password
   * @param {string} email 
   * @param {string} password 
   */
  async signIn(email, password) {
    if (isAuthPending) {
      console.warn('⚠️ [AUTH] signIn request blocked: An authentication request is already in-flight.');
      return {
        success: false,
        data: null,
        error: {
          code: AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED,
          message: 'An authentication request is already in progress. Please wait a moment.'
        }
      };
    }

    signinRequestCount++;
    isAuthPending = true;

    const requestId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).substring(2, 8);

    console.log(`[AUTH] [ReqID:${requestId}] Login invocation #${signinRequestCount} for: ${email}`);
    console.log(`[AUTH] [ReqID:${requestId}] Supabase HTTP signIn request started...`);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      console.log(`[AUTH] [ReqID:${requestId}] Supabase HTTP signIn request finished.`);

      if (error) {
        return { success: false, data: null, error: normalizeAuthError(error) };
      }

      return {
        success: true,
        data: {
          user: data.user,
          session: data.session
        },
        error: null
      };
    } catch (err) {
      console.error(`❌ [AUTH] [ReqID:${requestId}] Supabase signIn exception:`, err);
      return { success: false, data: null, error: normalizeAuthError(err) };
    } finally {
      isAuthPending = false;
    }
  },

  /**
   * Sign out current user session
   */
  async signOut() {
    console.log('🔒 [AUTH] signOut called');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { success: false, data: null, error: normalizeAuthError(error) };
      }
      return { success: true, data: null, error: null };
    } catch (err) {
      return { success: false, data: null, error: normalizeAuthError(err) };
    }
  },

  /**
   * Retrieve current authenticated user object
   */
  async getUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        return { success: false, data: null, error: normalizeAuthError(error) };
      }
      return { success: true, data: user, error: null };
    } catch (err) {
      return { success: false, data: null, error: normalizeAuthError(err) };
    }
  },

  /**
   * Retrieve current active authentication session
   */
  async getSession() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        return { success: false, data: null, error: normalizeAuthError(error) };
      }
      return { success: true, data: session, error: null };
    } catch (err) {
      return { success: false, data: null, error: normalizeAuthError(err) };
    }
  },

  /**
   * Register auth state change listener (Enforces single registration)
   * @param {function} callback - Callback function (event, session) => void
   */
  onAuthStateChange(callback) {
    if (isListenerRegistered) {
      console.log('ℹ️ [AUTH] onAuthStateChange listener already registered.');
      return;
    }
    isListenerRegistered = true;
    console.log('🔔 [AUTH] Registering onAuthStateChange listener (once)');

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log(`🔔 [AUTH] Event triggered: ${event}`);
      callback(event, session);
    });
    return subscription;
  },

  /**
   * Trigger password reset email request
   * @param {string} email 
   * @param {string} redirectTo Optional redirect URL for recovery link
   */
  async sendPasswordResetEmail(email, redirectTo = window.location.href) {
    if (isAuthPending) {
      return {
        success: false,
        data: null,
        error: { code: AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED, message: 'Request in progress.' }
      };
    }

    isAuthPending = true;
    console.log('🔒 [AUTH] sendPasswordResetEmail called for:', email);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo
      });

      if (error) {
        return { success: false, data: null, error: normalizeAuthError(error) };
      }

      return { success: true, data: { emailSent: true }, error: null };
    } catch (err) {
      return { success: false, data: null, error: normalizeAuthError(err) };
    } finally {
      isAuthPending = false;
    }
  },

  /**
   * Update password for current authenticated/recovery session
   * @param {string} newPassword 
   */
  async updatePassword(newPassword) {
    if (isAuthPending) {
      return {
        success: false,
        data: null,
        error: { code: AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED, message: 'Request in progress.' }
      };
    }

    isAuthPending = true;
    console.log('🔒 [AUTH] updatePassword called');

    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        return { success: false, data: null, error: normalizeAuthError(error) };
      }

      return { success: true, data: data.user, error: null };
    } catch (err) {
      return { success: false, data: null, error: normalizeAuthError(err) };
    } finally {
      isAuthPending = false;
    }
  },

  /**
   * Resend verification email to user
   * @param {string} email 
   */
  async resendVerificationEmail(email) {
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email
      });

      if (error) {
        return { success: false, data: null, error: normalizeAuthError(error) };
      }

      return { success: true, data: { emailSent: true }, error: null };
    } catch (err) {
      return { success: false, data: null, error: normalizeAuthError(err) };
    }
  }
};
