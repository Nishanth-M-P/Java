/**
 * Forgot Password Form Component
 * Connects UI form inputs to authService.sendPasswordResetEmail()
 */

import { authService } from '../auth/index.js';

export function createForgotPasswordForm({ onSuccess, onError, onNavigateLogin }) {
  const container = document.createElement('div');
  container.className = 'form-container';

  container.innerHTML = `
    <div class="card-header">
      <div class="logo-badge">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      </div>
      <h1 class="card-title">Reset Password</h1>
      <p class="card-subtitle">Enter your email to receive a password reset link</p>
    </div>

    <div id="forgot-alert" class="alert-banner hidden"></div>

    <form id="forgot-form" class="auth-form" novalidate>
      <div class="input-group">
        <label for="forgot-email">Email Address</label>
        <div class="input-wrapper">
          <span class="input-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </span>
          <input type="email" id="forgot-email" placeholder="you@example.com" required autocomplete="email">
        </div>
      </div>

      <button type="submit" id="btn-forgot-submit" class="btn-submit">
        <span class="spinner hidden" id="forgot-spinner"></span>
        <span id="forgot-btn-text">Send Password Reset Link</span>
      </button>
    </form>

    <div class="footer-links">
      <p>Remembered your password? <a href="#" id="link-goto-login-2">Back to Sign In</a></p>
    </div>
  `;

  // Attach event listeners
  const form = container.querySelector('#forgot-form');
  const alertEl = container.querySelector('#forgot-alert');
  const emailInput = container.querySelector('#forgot-email');
  const submitBtn = container.querySelector('#btn-forgot-submit');
  const spinner = container.querySelector('#forgot-spinner');
  const btnText = container.querySelector('#forgot-btn-text');
  const linkLogin = container.querySelector('#link-goto-login-2');

  if (linkLogin && onNavigateLogin) {
    linkLogin.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigateLogin();
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertEl.className = 'alert-banner hidden';

    const email = emailInput.value.trim();

    if (!email) {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = 'Please enter your email address.';
      return;
    }

    submitBtn.disabled = true;
    spinner.classList.remove('hidden');
    btnText.style.opacity = '0.7';

    const result = await authService.sendPasswordResetEmail(email);

    submitBtn.disabled = false;
    spinner.classList.add('hidden');
    btnText.style.opacity = '1';

    if (result.success) {
      alertEl.className = 'alert-banner success';
      alertEl.textContent = '📩 Password reset link sent to your email address!';
      if (onSuccess) onSuccess(result.data);
    } else {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = result.error.message;
      if (onError) onError(result.error);
    }
  });

  return container;
}
