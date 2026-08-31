/**
 * Centralized Error Normalization System for Supabase Authentication
 * Converts raw Supabase/HTTP errors into predictable, standard error objects.
 */

export const AUTH_ERROR_CODES = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_NOT_CONFIRMED: 'EMAIL_NOT_CONFIRMED',
  USER_ALREADY_EXISTS: 'USER_ALREADY_EXISTS',
  WEAK_PASSWORD: 'WEAK_PASSWORD',
  INVALID_EMAIL: 'INVALID_EMAIL',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
};

export function normalizeAuthError(err) {
  if (!err) return null;

  const rawMsg = (err.message || '').toLowerCase();
  const status = err.status || err.statusCode;

  // 1. Rate Limiting (429)
  if (status === 429 || rawMsg.includes('rate limit') || rawMsg.includes('security purposes')) {
    return {
      code: AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED,
      message: 'Too many authentication attempts. Please wait 60 seconds before trying again.'
    };
  }

  // 2. Invalid Credentials
  if (rawMsg.includes('invalid login credentials') || rawMsg.includes('invalid credentials')) {
    return {
      code: AUTH_ERROR_CODES.INVALID_CREDENTIALS,
      message: 'Invalid email or password. Please check your credentials and try again.'
    };
  }

  // 3. Email Not Confirmed
  if (rawMsg.includes('email not confirmed')) {
    return {
      code: AUTH_ERROR_CODES.EMAIL_NOT_CONFIRMED,
      message: 'Your email address has not been verified yet. Please check your email inbox.'
    };
  }

  // 4. User Already Registered
  if (rawMsg.includes('user already registered') || rawMsg.includes('already exists')) {
    return {
      code: AUTH_ERROR_CODES.USER_ALREADY_EXISTS,
      message: 'An account with this email address already exists.'
    };
  }

  // 5. Weak Password
  if (rawMsg.includes('password') && (rawMsg.includes('6 characters') || rawMsg.includes('weak'))) {
    return {
      code: AUTH_ERROR_CODES.WEAK_PASSWORD,
      message: 'Password is too weak. Must be at least 6 characters long.'
    };
  }

  // 6. Invalid Email Syntax/Domain
  if (rawMsg.includes('invalid') && rawMsg.includes('email')) {
    return {
      code: AUTH_ERROR_CODES.INVALID_EMAIL,
      message: 'Please enter a valid email address.'
    };
  }

  // 7. Network / Connection Error
  if (rawMsg.includes('fetch') || rawMsg.includes('network')) {
    return {
      code: AUTH_ERROR_CODES.NETWORK_ERROR,
      message: 'Network connection error. Please check your internet connection.'
    };
  }

  // Fallback default
  return {
    code: AUTH_ERROR_CODES.UNKNOWN_ERROR,
    message: err.message || 'An unexpected authentication error occurred.'
  };
}
