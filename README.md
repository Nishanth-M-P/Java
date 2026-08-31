# Reusable Production-Ready Supabase Authentication Module

A **standalone, framework-agnostic, zero-UI-dependency** authentication module built on top of **Supabase Auth** (`@supabase/supabase-js` v2).

> **Goal**: Designed so you can copy the `src/auth/` folder into any web project (Vanilla JS, React, Vue, Svelte, Next.js, etc.) and start authenticating users in less than 2 minutes.

---

## 📁 Repository Structure

```text
├── .env.example              # Template environment variables
├── .env                      # Real credentials (gitignored)
├── .gitignore                # Security rule preventing secret leaks
├── README.md                 # Complete documentation & educational guide
├── index.html                # Entry point mounting demo app
├── styles.css                # Polished responsive component styles
└── src/
    ├── auth/                 # 🚀 STANDALONE REUSABLE AUTH MODULE (Copy this folder)
    │   ├── config.js         # Configuration loader
    │   ├── supabaseClient.js # Centralized Supabase client singleton
    │   ├── authErrors.js     # Error normalization & standard error codes
    │   ├── authService.js    # Standardized API layer returning { success, data, error }
    │   ├── authGuard.js      # Protected route & session checker
    │   └── index.js          # Main module entry point export
    │
    ├── components/           # UI Form Components (Decoupled from auth internals)
    │   ├── LoginForm.js
    │   ├── SignupForm.js
    │   ├── ForgotPasswordForm.js
    │   └── ResetPasswordForm.js
    │
    ├── pages/                # Page Views
    │   └── DashboardView.js
    │
    └── app.js                # Demo Application Orchestrator
```

---

## 🔒 Security Configuration

### Environment Variables
All configuration is loaded from environment parameters.

Copy `.env.example` to `.env`:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

### Critical Security Rules
> [!CAUTION]
> 1. **NEVER** expose your Supabase `secret` or `service_role` key in frontend code, HTML, or `.env` files accessible to the client.
> 2. `.env` is listed in `.gitignore` to prevent secret leaks to version control repositories.

---

## 📋 Step-by-Step Guide: How to Add This Module to Any Project

To reuse this authentication module in any future project:

### Step 1: Copy the `src/auth/` folder into your project
```bash
cp -r src/auth /path/to/your-new-project/src/
```

### Step 2: Install Supabase JS SDK
```bash
npm install @supabase/supabase-js
```
*(Or include `<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>` in your HTML).*

### Step 3: Configure Environment Variables
Create a `.env` file containing your Supabase project URL and publishable key:
```env
SUPABASE_URL=https://xyz.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

### Step 4: Import and Use `auth` in your code
```javascript
import { auth, authGuard } from './auth/index.js';

// 1. Sign Up
const signupResult = await auth.signUp('user@example.com', 'Password123!', { full_name: 'John Doe' });
if (signupResult.success) {
  console.log('User registered:', signupResult.data.user);
}

// 2. Sign In
const signinResult = await auth.signIn('user@example.com', 'Password123!');
if (signinResult.success) {
  console.log('User signed in:', signinResult.data.session);
}

// 3. Protect a Page/Route
authGuard.requireAuth(
  (user, session) => {
    console.log('Access granted for:', user.email);
  },
  (error) => {
    console.log('Access denied. Redirecting to login...');
  }
);
```

---

## 🎓 Educational Deep-Dive: How Authentication Works

### 1. What happens during signup?
When `auth.signUp(email, password, metadata)` is called:
```text
Browser Client                     Supabase Auth API                     Auth Database
      │                                    │                                   │
      ├───── POST /auth/v1/signup ────────►│                                   │
      │      (email, password, metadata)   ├──── Hash password (Bcrypt/Argon2) ┤
      │                                    │──── Insert into auth.users ──────►│
      │◄──── HTTP 200 (User Object) ───────┤                                   │
```
1. Password is sent over HTTPS to Supabase Auth API.
2. Supabase hashes the password using bcrypt/Argon2 and stores the record in the isolated `auth.users` schema.
3. If email confirmation is required, Supabase dispatches a verification link via SMTP.

---

### 2. What happens during signin?
```text
Browser Client                     Supabase Auth API                     Auth Database
      │                                    │                                   │
      ├─ POST /auth/v1/token?grant=password┤                                   │
      │  (email, password)                 ├──── Compare hashed password ─────►│
      │                                    ├──── Generate JWT Access & Refresh ┤
      │◄─ HTTP 200 (JWT Session Token) ────┤                                   │
```
1. Client sends credentials.
2. Supabase verifies hashed password.
3. Upon success, Supabase issues a JSON Web Token (**JWT Access Token**) and a **Refresh Token**.

---

### 3. Where is the password stored?
Passwords are **NEVER** stored in plain text or in application code/localStorage. Supabase Auth stores password hashes securely in its private `auth.users` database table protected by cryptographic salting.

---

### 4. What is a Session?
A session represents an active authenticated state between the browser client and Supabase. It contains:
- `user`: User profile, metadata, ID, email.
- `access_token`: Short-lived JWT used to authorize API calls.
- `refresh_token`: Long-lived token used to issue new access tokens automatically.

---

### 5. What is an Access Token?
A short-lived JWT (JSON Web Token) containing signed claims (user ID, role, expiration `exp`). Sent in HTTP headers: `Authorization: Bearer <access_token>` to prove identity.

---

### 6. What is a Refresh Token?
A long-lived secret token securely stored in local storage or HTTP-only cookies. When the Access Token expires (typically after 1 hour), the Supabase client automatically sends the Refresh Token to obtain a new Access Token without prompting the user to re-type their password.

---

### 7. What does `getSession()` do?
Checks local browser storage for an existing session token, validates its expiration, and returns the session object.

---

### 8. What does `getUser()` do?
Sends an HTTP request to Supabase Auth API (`GET /auth/v1/user`) using the current access token to fetch the authentic, server-verified user profile.

---

### 9. What does `onAuthStateChange()` do?
Registers a real-time event listener that triggers callbacks whenever authentication events happen (`SIGNED_IN`, `SIGNED_OUT`, `TOKEN_REFRESHED`, `USER_UPDATED`, `PASSWORD_RECOVERY`).

---

### 10. How does logout work?
`auth.signOut()` revokes the active session on Supabase servers and clears token storage in the browser client.

---

### 11. How does password reset work?
1. User requests reset via `sendPasswordResetEmail(email)`.
2. Supabase sends a unique recovery token link: `https://yourapp.com/#type=recovery&access_token=...`.
3. Clicking the link opens the app in a recovery session context.
4. User submits new password via `updatePassword(newPassword)`.

---

### 12. How does email verification work?
1. `signUp()` sends a confirmation link containing a token.
2. Clicking the email link calls `/auth/v1/verify` on Supabase, changing user status from `unconfirmed` to `confirmed`.

---

### 13. Why shouldn't I use the Supabase Secret Key in frontend code?
The **Secret Key (Service Role Key)** bypasses all database Row Level Security (RLS) policies. Putting it in frontend code allows anyone to read/delete/modify your entire database. **Only use Publishable / Anon key in frontend.**

---

### 14. What is Row Level Security (RLS)?
RLS is a database security feature in PostgreSQL that controls which rows a user can read, insert, update, or delete based on their authenticated JWT user ID (`auth.uid()`).

---

### 15. How does authentication differ from authorization?
- **Authentication (AuthN)**: *Who are you?* (Verifying email/password to prove identity).
- **Authorization (AuthZ)**: *What are you allowed to do?* (Checking permissions or RLS policies to grant or deny access to data/pages).

---

## 🧪 Testing Checklist

- [x] **Sign Up**: Register new user with name metadata (`full_name`).
- [x] **Sign In**: Login with correct credentials.
- [x] **Invalid Login**: Attempt login with wrong password & verify normalized error object.
- [x] **Password Reset**: Request password reset email & handle recovery state.
- [x] **Protected Guard**: Verify `authGuard.requireAuth` blocks unauthenticated access.
- [x] **Session Persistence**: Refresh browser while logged in and verify session remains active.
- [x] **Sign Out**: Sign out and confirm session is cleared.
- [x] **Security Audit**: Verify `.env` is in `.gitignore` and no secret key is exposed.
