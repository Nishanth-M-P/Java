/**
 * Reusable Auth Guard
 * Verifies active session before granting access to protected routes or actions.
 */

import { authService } from './authService.js';

export const authGuard = {
  /**
   * Protect a route or view based on authentication state
   * @param {function} onAuthenticated - Callback when session is valid
   * @param {function} onUnauthenticated - Callback when unauthenticated
   */
  async requireAuth(onAuthenticated, onUnauthenticated) {
    const result = await authService.getSession();
    
    if (result.success && result.data && result.data.user) {
      if (typeof onAuthenticated === 'function') {
        onAuthenticated(result.data.user, result.data);
      }
      return true;
    } else {
      if (typeof onUnauthenticated === 'function') {
        onUnauthenticated(result.error);
      }
      return false;
    }
  }
};
