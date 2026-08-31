/**
 * Demo Application Orchestrator
 * Mounts reusable Auth UI Components and demonstrates `authGuard` & `authService` usage.
 */

import { authService, authGuard } from './auth/index.js';
import { createLoginForm } from './components/LoginForm.js';
import { createSignupForm } from './components/SignupForm.js';
import { createForgotPasswordForm } from './components/ForgotPasswordForm.js';
import { createResetPasswordForm } from './components/ResetPasswordForm.js';
import { createDashboardView } from './pages/DashboardView.js';

const appMount = document.getElementById('app');

// State
let currentView = 'login'; // 'login' | 'signup' | 'forgot-password' | 'reset-password' | 'dashboard'

async function initApp() {
  // 1. Listen for password recovery hash in URL (from Supabase password reset link)
  if (window.location.hash && window.location.hash.includes('type=recovery')) {
    currentView = 'reset-password';
  }

  // 2. Register Auth State Change Listener
  authService.onAuthStateChange((event, session) => {
    console.log('🔔 [App] Auth State Event:', event);

    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      if (session?.user) {
        renderDashboard(session.user, session);
      }
    } else if (event === 'SIGNED_OUT') {
      renderView('login');
    } else if (event === 'PASSWORD_RECOVERY') {
      renderView('reset-password');
    }
  });

  // 3. Check Initial Session via authGuard
  await authGuard.requireAuth(
    (user, session) => {
      renderDashboard(user, session);
    },
    () => {
      if (currentView !== 'reset-password') {
        renderView('login');
      } else {
        renderView('reset-password');
      }
    }
  );
}

function renderDashboard(user, session) {
  currentView = 'dashboard';
  appMount.innerHTML = '';
  const dashboard = createDashboardView({
    user,
    session,
    onSignOut: () => {
      renderView('login');
    }
  });
  appMount.appendChild(dashboard);
}

function renderView(viewName) {
  currentView = viewName;
  appMount.innerHTML = '';

  const cardWrapper = document.createElement('div');
  cardWrapper.className = 'card';

  if (viewName === 'login') {
    const loginForm = createLoginForm({
      onSuccess: (data) => {
        if (data.user) {
          renderDashboard(data.user, data.session);
        }
      },
      onNavigateForgotPassword: () => renderView('forgot-password'),
      onNavigateSignup: () => renderView('signup')
    });
    cardWrapper.appendChild(loginForm);

  } else if (viewName === 'signup') {
    const signupForm = createSignupForm({
      onSuccess: (data) => {
        if (data.session) {
          renderDashboard(data.user, data.session);
        }
      },
      onNavigateLogin: () => renderView('login')
    });
    cardWrapper.appendChild(signupForm);

  } else if (viewName === 'forgot-password') {
    const forgotForm = createForgotPasswordForm({
      onNavigateLogin: () => renderView('login')
    });
    cardWrapper.appendChild(forgotForm);

  } else if (viewName === 'reset-password') {
    const resetForm = createResetPasswordForm({
      onSuccess: () => {
        setTimeout(() => renderView('login'), 2000);
      },
      onNavigateLogin: () => renderView('login')
    });
    cardWrapper.appendChild(resetForm);
  }

  appMount.appendChild(cardWrapper);
}

// Start application
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
