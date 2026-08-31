/**
 * Sign Up Form Component
 * Connects UI form inputs to authService.signUp() with strict single-submission guard & loading state.
 */

import { authService, AUTH_ERROR_CODES } from '../auth/index.js';

export function createSignupForm({ onSuccess, onError, onNavigateLogin }) {
  const container = document.createElement('div');
  container.className = 'form-container';

  container.innerHTML = `
    <div class="card-header">
      <div class="logo-badge">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
      </div>
      <h1 class="card-title">Create Account</h1>
      <p class="card-subtitle">Sign up for a new account with your email</p>
    </div>

    <div id="signup-alert" class="alert-banner hidden"></div>

    <form id="signup-form" class="auth-form" novalidate>
      <div class="input-group">
        <label for="signup-name">Full Name</label>
        <div class="input-wrapper">
          <span class="input-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </span>
          <input type="text" id="signup-name" placeholder="John Doe" autocomplete="name">
        </div>
      </div>

      <div class="input-group">
        <label for="signup-email">Email Address</label>
        <div class="input-wrapper">
          <span class="input-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </span>
          <input type="email" id="signup-email" placeholder="you@example.com" required autocomplete="email">
        </div>
      </div>

      <div class="input-group">
        <label for="signup-password">Password (min 6 chars)</label>
        <div class="input-wrapper">
          <span class="input-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </span>
          <input type="password" id="signup-password" placeholder="••••••••" required autocomplete="new-password">
          <button type="button" id="toggle-signup-password" class="toggle-password" aria-label="Toggle password">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
        </div>
      </div>

      <button type="submit" id="btn-signup-submit" class="btn-submit">
        <span class="spinner hidden" id="signup-spinner"></span>
        <span id="signup-btn-text">Sign Up</span>
      </button>
    </form>

    <div class="footer-links">
      <p>Already have an account? <a href="#" id="link-goto-login">Sign In</a></p>
    </div>
  `;

  // Element references
  const form = container.querySelector('#signup-form');
  const alertEl = container.querySelector('#signup-alert');
  const nameInput = container.querySelector('#signup-name');
  const emailInput = container.querySelector('#signup-email');
  const passwordInput = container.querySelector('#signup-password');
  const submitBtn = container.querySelector('#btn-signup-submit');
  const spinner = container.querySelector('#signup-spinner');
  const btnText = container.querySelector('#signup-btn-text');
  const togglePassBtn = container.querySelector('#toggle-signup-password');
  const linkLogin = container.querySelector('#link-goto-login');

  // Synchronous submission ref guard
  let isSubmittingRef = false;

  togglePassBtn.addEventListener('click', () => {
    const isPass = passwordInput.type === 'password';
    passwordInput.type = isPass ? 'text' : 'password';
  });

  if (linkLogin && onNavigateLogin) {
    linkLogin.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigateLogin();
    });
  }

  // SINGLE SOURCE OF TRUTH: Form Submit Event with Synchronous Ref Guard
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Synchronous ref guard check
    if (isSubmittingRef) {
      console.warn('⚠️ [AUTH] Duplicate signup submission blocked synchronously by ref guard.');
      return;
    }

    isSubmittingRef = true;
    alertEl.className = 'alert-banner hidden';

    const fullName = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = 'Please fill in all required fields.';
      isSubmittingRef = false;
      return;
    }

    if (password.length < 6) {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = 'Password must be at least 6 characters long.';
      isSubmittingRef = false;
      return;
    }

    // Immediately disable button and show loading state
    submitBtn.disabled = true;
    spinner.classList.remove('hidden');
    btnText.textContent = 'Creating account...';
    btnText.style.opacity = '0.7';

    try {
      const result = await authService.signUp(email, password, { full_name: fullName });

      if (result.success) {
        if (result.data.requiresEmailConfirmation) {
          alertEl.className = 'alert-banner success';
          alertEl.textContent = '🎉 Account created! Please check your email inbox to confirm your registration before signing in.';
        } else {
          alertEl.className = 'alert-banner success';
          alertEl.textContent = '🎉 Account created and signed in!';
        }
        if (onSuccess) onSuccess(result.data);
      } else {
        alertEl.className = 'alert-banner error';

        if (result.error.code === AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED) {
          alertEl.textContent = 'Too many signup attempts. Please wait a few minutes and try again.';
        } else {
          alertEl.textContent = result.error.message;
        }

        if (onError) onError(result.error);
      }
    } catch (err) {
      console.error('Signup Form Exception:', err);
      alertEl.className = 'alert-banner error';
      alertEl.textContent = 'An unexpected error occurred. Please try again.';
    } finally {
      // Always reset submission ref guard and re-enable button
      isSubmittingRef = false;
      submitBtn.disabled = false;
      spinner.classList.add('hidden');
      btnText.textContent = 'Sign Up';
      btnText.style.opacity = '1';
    }
  });

  return container;
}
