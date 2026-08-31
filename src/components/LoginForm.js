/**
 * Login Form Component
 * Connects UI form inputs to authService.signIn() with single submit handling & 429 rate limit cooldown.
 */

import { authService, AUTH_ERROR_CODES } from '../auth/index.js';

export function createLoginForm({ onSuccess, onError, onNavigateForgotPassword, onNavigateSignup }) {
  const container = document.createElement('div');
  container.className = 'form-container';

  container.innerHTML = `
    <div class="card-header">
      <div class="logo-badge">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </div>
      <h1 class="card-title">Welcome Back</h1>
      <p class="card-subtitle">Sign in with your email & password</p>
    </div>

    <div id="form-alert" class="alert-banner hidden"></div>

    <form id="login-form" class="auth-form" novalidate>
      <div class="input-group">
        <label for="login-email">Email Address</label>
        <div class="input-wrapper">
          <span class="input-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </span>
          <input type="email" id="login-email" placeholder="you@example.com" required autocomplete="email">
        </div>
      </div>

      <div class="input-group">
        <label for="login-password">Password</label>
        <div class="input-wrapper">
          <span class="input-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </span>
          <input type="password" id="login-password" placeholder="••••••••" required autocomplete="current-password">
          <button type="button" id="toggle-login-password" class="toggle-password" aria-label="Toggle password">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
        </div>
        <a href="#" id="link-forgot-password" class="forgot-link">Forgot Password?</a>
      </div>

      <button type="submit" id="btn-login-submit" class="btn-submit">
        <span class="spinner hidden" id="login-spinner"></span>
        <span id="login-btn-text">Sign In</span>
      </button>
    </form>

    <div class="footer-links">
      <p>Don't have an account? <a href="#" id="link-goto-signup">Sign Up</a></p>
    </div>
  `;

  // Attach event listeners
  const form = container.querySelector('#login-form');
  const alertEl = container.querySelector('#form-alert');
  const emailInput = container.querySelector('#login-email');
  const passwordInput = container.querySelector('#login-password');
  const submitBtn = container.querySelector('#btn-login-submit');
  const spinner = container.querySelector('#login-spinner');
  const btnText = container.querySelector('#login-btn-text');
  const togglePassBtn = container.querySelector('#toggle-login-password');

  const linkForgot = container.querySelector('#link-forgot-password');
  const linkSignup = container.querySelector('#link-goto-signup');

  togglePassBtn.addEventListener('click', () => {
    const isPass = passwordInput.type === 'password';
    passwordInput.type = isPass ? 'text' : 'password';
  });

  if (linkForgot && onNavigateForgotPassword) {
    linkForgot.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigateForgotPassword();
    });
  }

  if (linkSignup && onNavigateSignup) {
    linkSignup.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigateSignup();
    });
  }

  // Rate limit cooldown helper
  function startCooldownTimer(seconds) {
    let remaining = seconds;
    submitBtn.disabled = true;
    btnText.textContent = `Please wait (${remaining}s)`;

    const interval = setInterval(() => {
      remaining--;
      if (remaining > 0) {
        btnText.textContent = `Please wait (${remaining}s)`;
      } else {
        clearInterval(interval);
        submitBtn.disabled = false;
        btnText.textContent = 'Sign In';
      }
    }, 1000);
  }

  // SINGLE SOURCE OF TRUTH: Form Submit Event
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    console.log('📝 [AUTH] Login form submitted');

    alertEl.className = 'alert-banner hidden';

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = 'Please fill in both email and password.';
      return;
    }

    // Immediately disable button to prevent double-submit
    submitBtn.disabled = true;
    spinner.classList.remove('hidden');
    btnText.style.opacity = '0.7';

    try {
      const result = await authService.signIn(email, password);

      if (result.success) {
        if (onSuccess) onSuccess(result.data);
      } else {
        alertEl.className = 'alert-banner error';
        alertEl.textContent = result.error.message;

        if (result.error.code === AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED) {
          startCooldownTimer(10); // 10 second cooldown
        }

        if (onError) onError(result.error);
      }
    } finally {
      // Re-enable button if not in rate limit cooldown
      if (!btnText.textContent.includes('Please wait')) {
        submitBtn.disabled = false;
      }
      spinner.classList.add('hidden');
      btnText.style.opacity = '1';
    }
  });

  return container;
}
