// Retrieve Supabase Configuration
const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = window.SUPABASE_CONFIG || {
  SUPABASE_URL: 'https://mfczperkvphqrxnsmkbt.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_crgswh2kVG1E2ZRh329Kfw_aYVW5i-v'
};

let supabase = null;

// Initialize Supabase Client safely
function initSupabase() {
  if (window.supabase) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    return true;
  }
  console.error('Supabase CDN library not loaded yet.');
  return false;
}

// DOM Elements
const authCard = document.getElementById('auth-card');
const dashboardCard = document.getElementById('dashboard-card');
const tabSignin = document.getElementById('tab-signin');
const tabSignup = document.getElementById('tab-signup');
const signupNameGroup = document.getElementById('signup-name-group');
const authForm = document.getElementById('auth-form');
const formTitle = document.getElementById('form-title');
const formSubtitle = document.getElementById('form-subtitle');
const btnSubmit = document.getElementById('btn-submit');
const btnSubmitText = document.getElementById('btn-submit-text');
const btnSpinner = document.getElementById('btn-spinner');
const forgotPasswordLink = document.getElementById('forgot-password-link');
const togglePasswordBtn = document.getElementById('toggle-password');
const passwordInput = document.getElementById('password');
const emailInput = document.getElementById('email');
const fullNameInput = document.getElementById('full-name');
const alertBanner = document.getElementById('alert-banner');
const toastContainer = document.getElementById('toast-container');
const btnDemoLogin = document.getElementById('btn-demo-login');

// State
let currentMode = 'signin'; // 'signin' | 'signup' | 'reset'

// Init Auth Check
async function init() {
  if (!initSupabase()) {
    showAlert('Connecting to Supabase... If this persists, check internet connection or refresh page.', 'info');
    setTimeout(init, 1000);
    return;
  }

  setupEventListeners();
  
  // Check initial session state
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) {
      console.error('Session error:', error);
    }
    updateUIForSession(session);
  } catch (e) {
    console.error('Auth Session check failed:', e);
  }

  // Listen for Auth changes
  supabase.auth.onAuthStateChange((event, session) => {
    console.log('Auth State Event:', event);
    updateUIForSession(session);
  });
}

function updateUIForSession(session) {
  if (session && session.user) {
    showDashboard(session.user);
  } else {
    showAuth();
  }
}

// UI State Switchers
function setMode(mode) {
  currentMode = mode;
  clearAlert();

  if (mode === 'signin') {
    tabSignin.classList.add('active');
    tabSignup.classList.remove('active');
    signupNameGroup.classList.add('hidden');
    forgotPasswordLink.classList.remove('hidden');
    passwordInput.parentElement.parentElement.classList.remove('hidden');
    formTitle.textContent = 'Welcome Back';
    formSubtitle.textContent = 'Enter your credentials to access your account';
    btnSubmitText.textContent = 'Sign In';
  } else if (mode === 'signup') {
    tabSignin.classList.remove('active');
    tabSignup.classList.add('active');
    signupNameGroup.classList.remove('hidden');
    forgotPasswordLink.classList.add('hidden');
    passwordInput.parentElement.parentElement.classList.remove('hidden');
    formTitle.textContent = 'Create Account';
    formSubtitle.textContent = 'Sign up for a new account with your email';
    btnSubmitText.textContent = 'Sign Up';
  } else if (mode === 'reset') {
    tabSignin.classList.remove('active');
    tabSignup.classList.remove('active');
    signupNameGroup.classList.add('hidden');
    forgotPasswordLink.classList.add('hidden');
    passwordInput.parentElement.parentElement.classList.add('hidden');
    formTitle.textContent = 'Reset Password';
    formSubtitle.textContent = 'Enter your email to receive a password reset link';
    btnSubmitText.textContent = 'Send Reset Link';
  }
}

function showAuth() {
  authCard.classList.remove('hidden');
  dashboardCard.classList.add('hidden');
}

function showDashboard(user) {
  authCard.classList.add('hidden');
  dashboardCard.classList.remove('hidden');

  const avatar = document.getElementById('user-avatar');
  const userEmail = document.getElementById('user-email');
  const userId = document.getElementById('user-id');
  const userCreated = document.getElementById('user-created');
  const userName = document.getElementById('user-name');

  const displayName = user.user_metadata?.full_name || (user.email ? user.email.split('@')[0] : 'Demo User');
  avatar.textContent = displayName.charAt(0).toUpperCase();
  userEmail.textContent = user.email || 'demo@supabase.app';
  userId.textContent = user.id ? (user.id.slice(0, 18) + '...') : 'usr_demo_123456';
  userCreated.textContent = user.created_at ? new Date(user.created_at).toLocaleDateString() : new Date().toLocaleDateString();
  if (userName) userName.textContent = displayName;
}

// Alert Banner & Toast Handling
function showAlert(message, type = 'info') {
  if (alertBanner) {
    alertBanner.className = `alert-banner ${type}`;
    alertBanner.innerHTML = message;
    alertBanner.classList.remove('hidden');
  }
  showToast(message, type);
}

function clearAlert() {
  if (alertBanner) {
    alertBanner.className = 'alert-banner hidden';
    alertBanner.innerHTML = '';
  }
}

function showToast(message, type = 'info') {
  if (!toastContainer) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close">&times;</button>
  `;

  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.remove();
  });

  toastContainer.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) toast.remove();
  }, 5000);
}

// Event Listeners
function setupEventListeners() {
  // Tabs
  tabSignin.addEventListener('click', () => setMode('signin'));
  tabSignup.addEventListener('click', () => setMode('signup'));

  // Forgot password click
  forgotPasswordLink.addEventListener('click', (e) => {
    e.preventDefault();
    setMode('reset');
  });

  // Toggle Password Visibility
  togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    togglePasswordBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
  });

  // Demo Login Button
  if (btnDemoLogin) {
    btnDemoLogin.addEventListener('click', () => {
      clearAlert();
      const mockUser = {
        id: 'usr_demo_' + Math.random().toString(36).substring(2, 9),
        email: 'demo.user@supabase.app',
        created_at: new Date().toISOString(),
        user_metadata: { full_name: 'Demo Account' }
      };
      showDashboard(mockUser);
      showToast('Welcome to Demo Access!', 'success');
    });
  }

  // Form Submit
  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();

    if (!supabase) {
      showAlert('Supabase client is still initializing. Please wait a moment.', 'error');
      return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const fullName = fullNameInput.value.trim();

    // Client-side validations
    if (!email) {
      showAlert('Please enter your email address.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showAlert('Please enter a valid email address (e.g. user@gmail.com).', 'error');
      return;
    }

    setLoading(true);

    try {
      if (currentMode === 'signin') {
        if (!password) {
          showAlert('Please enter your password.', 'error');
          setLoading(false);
          return;
        }

        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
        showAlert('Successfully signed in!', 'success');

      } else if (currentMode === 'signup') {
        if (!password) {
          showAlert('Please enter a password.', 'error');
          setLoading(false);
          return;
        }

        if (password.length < 6) {
          showAlert('Password must be at least 6 characters long.', 'error');
          setLoading(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName }
          }
        });

        if (error) throw error;

        if (data.session) {
          showAlert('🎉 Account created and signed in!', 'success');
        } else if (data.user) {
          showAlert('🎉 Account created! Check your email inbox to confirm your account (or disable "Confirm Email" in Supabase Dashboard for instant auto-login).', 'success');
        } else {
          showAlert('Sign up submitted successfully!', 'success');
        }

      } else if (currentMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.href,
        });

        if (error) throw error;
        showAlert('Password reset link sent to your email address!', 'success');
        setTimeout(() => setMode('signin'), 3000);
      }
    } catch (err) {
      console.error('Authentication Error:', err);
      let errorMsg = err.message || 'An error occurred during authentication.';
      if (err.status === 429 || errorMsg.toLowerCase().includes('rate limit') || errorMsg.toLowerCase().includes('security purposes')) {
        errorMsg = '⏳ Supabase Rate Limit: Email signup rate limit reached for this IP/hour. Please wait 60s or use Demo Access below.';
      } else if (errorMsg.includes('invalid') && errorMsg.includes('email')) {
        errorMsg = 'Invalid email address or domain. Please use a valid address like yourname@gmail.com.';
      }
      showAlert(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  });

  // Sign Out
  document.getElementById('btn-logout').addEventListener('click', async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    showAuth();
    showAlert('Logged out successfully.', 'info');
    setMode('signin');
  });
}

function setLoading(isLoading) {
  btnSubmit.disabled = isLoading;
  if (isLoading) {
    btnSpinner.classList.remove('hidden');
    btnSubmitText.style.opacity = '0.7';
  } else {
    btnSpinner.classList.add('hidden');
    btnSubmitText.style.opacity = '1';
  }
}

// Start application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
