/**
 * Reset Password Form Component
 * Connects UI form inputs to authService.updatePassword()
 */

import { authService } from '../auth/index.js';

export function createResetPasswordForm({ onSuccess, onError, onNavigateLogin }) {
  const container = document.createElement('div');
  container.className = 'form-container';

  container.innerHTML = `
    <div class="card-header">
      <div class="logo-badge">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      </div>
      <h1 class="card-title">Set New Password</h1>
      <p class="card-subtitle">Choose a new secure password for your account</p>
    </div>

    <div id="reset-alert" class="alert-banner hidden"></div>

    <form id="reset-form" class="auth-form" novalidate>
      <div class="input-group">
        <label for="new-password">New Password (min 6 chars)</label>
        <div class="input-wrapper">
          <span class="input-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </span>
          <input type="password" id="new-password" placeholder="••••••••" required autocomplete="new-password">
        </div>
      </div>

      <div class="input-group">
        <label for="confirm-password">Confirm Password</label>
        <div class="input-wrapper">
          <span class="input-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </span>
          <input type="password" id="confirm-password" placeholder="••••••••" required autocomplete="new-password">
        </div>
      </div>

      <button type="submit" id="btn-reset-submit" class="btn-submit">
        <span class="spinner hidden" id="reset-spinner"></span>
        <span id="reset-btn-text">Update Password</span>
      </button>
    </form>
  `;

  const form = container.querySelector('#reset-form');
  const alertEl = container.querySelector('#reset-alert');
  const newPassInput = container.querySelector('#new-password');
  const confirmPassInput = container.querySelector('#confirm-password');
  const submitBtn = container.querySelector('#btn-reset-submit');
  const spinner = container.querySelector('#reset-spinner');
  const btnText = container.querySelector('#reset-btn-text');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertEl.className = 'alert-banner hidden';

    const newPass = newPassInput.value.trim();
    const confirmPass = confirmPassInput.value.trim();

    if (!newPass || !confirmPass) {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = 'Please fill in both password fields.';
      return;
    }

    if (newPass.length < 6) {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = 'Password must be at least 6 characters long.';
      return;
    }

    if (newPass !== confirmPass) {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = 'Passwords do not match.';
      return;
    }

    submitBtn.disabled = true;
    spinner.classList.remove('hidden');
    btnText.style.opacity = '0.7';

    const result = await authService.updatePassword(newPass);

    submitBtn.disabled = false;
    spinner.classList.add('hidden');
    btnText.style.opacity = '1';

    if (result.success) {
      alertEl.className = 'alert-banner success';
      alertEl.textContent = '✅ Password updated successfully! Redirecting...';
      if (onSuccess) onSuccess(result.data);
    } else {
      alertEl.className = 'alert-banner error';
      alertEl.textContent = result.error.message;
      if (onError) onError(result.error);
    }
  });

  return container;
}
