/**
 * Protected Dashboard View Component
 * Renders authenticated user details and sign out button
 */

import { authService } from '../auth/index.js';

export function createDashboardView({ user, session, onSignOut }) {
  const container = document.createElement('div');
  container.className = 'dashboard-container';

  const displayName = user?.user_metadata?.full_name || (user?.email ? user.email.split('@')[0] : 'Authenticated User');
  const initial = displayName.charAt(0).toUpperCase();
  const createdAt = user?.created_at ? new Date(user.created_at).toLocaleDateString() : new Date().toLocaleDateString();

  container.innerHTML = `
    <div class="card dashboard">
      <div class="profile-avatar">${initial}</div>
      <div class="user-badge">Active Session</div>
      <h2 class="card-title">${displayName}</h2>
      <p class="card-subtitle" style="margin-bottom: 20px;">Authenticated via Supabase Auth</p>

      <div class="info-grid">
        <div class="info-row">
          <span class="info-label">Full Name:</span>
          <span class="info-value">${user?.user_metadata?.full_name || 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span class="info-value">${user?.email || 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">User ID:</span>
          <span class="info-value">${user?.id ? user.id.slice(0, 20) + '...' : 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Created At:</span>
          <span class="info-value">${createdAt}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Session Status:</span>
          <span class="info-value" style="color: #10b981;">Valid & Active</span>
        </div>
      </div>

      <button id="btn-dashboard-logout" class="btn-secondary">Sign Out</button>
    </div>
  `;

  const logoutBtn = container.querySelector('#btn-dashboard-logout');
  logoutBtn.addEventListener('click', async () => {
    logoutBtn.disabled = true;
    const result = await authService.signOut();
    if (result.success) {
      if (onSignOut) onSignOut();
    } else {
      alert('Sign out error: ' + result.error.message);
      logoutBtn.disabled = false;
    }
  });

  return container;
}
