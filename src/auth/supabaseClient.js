/**
 * Centralized Supabase Client Singleton with API Key Validation & Global Fetch Interceptor
 * Guarantees that 100% of outgoing requests targeting Supabase endpoints carry the required `apikey` header.
 */
import { AUTH_CONFIG } from './config.js';

let clientInstance = null;
let isInterceptorAttached = false;

// Attach a safe global fetch interceptor to guarantee apikey injection on all supabase.co calls
function attachFetchInterceptor(publicKey) {
  if (isInterceptorAttached || typeof window === 'undefined' || !window.fetch) return;
  isInterceptorAttached = true;

  const originalFetch = window.fetch;
  window.fetch = function (resource, options = {}) {
    const urlString = typeof resource === 'string' ? resource : (resource?.url || '');

    if (urlString && urlString.includes('supabase.co')) {
      options = options || {};
      let headersObj = {};

      if (options.headers instanceof Headers) {
        options.headers.forEach((val, key) => { headersObj[key] = val; });
      } else if (Array.isArray(options.headers)) {
        options.headers.forEach(([key, val]) => { headersObj[key] = val; });
      } else if (options.headers && typeof options.headers === 'object') {
        headersObj = { ...options.headers };
      }

      // Inject apikey header if missing
      if (!headersObj['apikey'] && !headersObj['ApiKey'] && !headersObj['APIKEY']) {
        headersObj['apikey'] = publicKey;
      }

      // Inject default Authorization header if missing
      if (!headersObj['Authorization'] && !headersObj['authorization']) {
        headersObj['Authorization'] = `Bearer ${publicKey}`;
      }

      options.headers = headersObj;
    }

    return originalFetch.call(this, resource, options);
  };
}

export function getSupabaseClient() {
  if (clientInstance) return clientInstance;

  // 1. Verify Supabase SDK is available
  if (!window.supabase) {
    throw new Error(
      '[Supabase Error] @supabase/supabase-js SDK library is not loaded. Ensure script is included in HTML.'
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

  // 3. Attach Global Fetch Interceptor for 100% request coverage
  attachFetchInterceptor(cleanKey);

  console.log('✅ [AUTH] Initializing Supabase Client Singleton with global apikey fetch interceptor.');

  // 4. Create Client Instance with explicit global headers options
  clientInstance = window.supabase.createClient(cleanUrl, cleanKey, {
    global: {
      headers: {
        'apikey': cleanKey,
        'Authorization': `Bearer ${cleanKey}`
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
