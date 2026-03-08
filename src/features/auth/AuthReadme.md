# Auth Feature — File Reference Guide

## What Was Built

Full frontend authentication system for TourDe North including:
- Signup with Firebase OTP phone verification
- Login with new-device/security-check OTP flow
- Forgot password with OTP verification
- Redux state management per auth action
- Protected routes with role-based access
- Session restoration on page refresh
- Axios interceptor with silent token refresh

---

## File Map — Where Each File Goes

```
src/
├── App.jsx                                          ← REPLACE your existing App.jsx
├── services/
│   └── api.js                                       ← REPLACE your existing api.js
├── store/
│   └── store.js                                     ← REPLACE (adds auth reducer)
├── utils/
│   ├── token.js                                     ← NEW — localStorage token helpers
│   └── navigation.js                                ← NEW — imperative nav for axios
├── routes/
│   ├── ProtectedRoute.jsx                           ← NEW — auth + role guard
│   └── routes.config.jsx                            ← REPLACE your routes.config.js
├── layout/
│   └── auth/
│       └── AuthLayout.jsx                           ← REPLACE your AuthLayout.jsx
├── styles/
│   └── animations/
│       └── PageTransition.jsx                       ← REPLACE (adds FadeSlideIn, etc.)
└── features/
    └── auth/
        ├── config/
        │   ├── countries.constants.js               ← KEEP (unchanged)
        │   └── formConfig.js                        ← REPLACE (updated)
        ├── validations/
        │   ├── signup.validation.js                 ← REPLACE your existing
        │   └── login.validation.js                  ← NEW
        ├── hooks/
        │   ├── useFirebaseOtp.js                    ← NEW — Firebase OTP logic
        │   └── useDeviceId.js                       ← NEW — stable device ID
        ├── services/
        │   └── auth.service.js                      ← NEW — all API calls
        ├── store/
        │   └── auth.slice.js                        ← NEW — Redux auth state
        ├── components/
        │   └── OtpInput.jsx                         ← NEW — reusable 6-box OTP
        └── pages/
            ├── Register.jsx                         ← REPLACE your Register.jsx
            ├── Login.jsx                            ← NEW
            └── ForgotPassword.jsx                   ← NEW
```

---

## Routes

| Path                    | Component       | Auth Required | Notes                        |
|-------------------------|-----------------|---------------|------------------------------|
| /auth/login             | Login           | No            | Public                       |
| /auth/signup            | Register        | No            | Public                       |
| /auth/forgot-password   | ForgotPassword  | No            | Public                       |
| /                       | MainLayout      | Yes           | Any authenticated user       |
| /admin                  | AdminLayout     | Yes           | admin, superadmin, police    |
| /superadmin             | SuperAdminLayout| Yes           | superadmin only              |

---

## Signup Flow

1. User fills all fields (validated in real-time with Zod)
2. Submit → `sendOtp(phone)` called via Firebase
3. OTP boxes appear ABOVE submit button (conditional render)
4. User enters OTP
5. Submit changes to "Verify & Create Account"
6. `verifyOtp(code)` → Firebase returns `idToken`
7. `idToken` stored in localStorage + Redux
8. `signupUser` thunk called with all form data + `idToken`
9. On success: tokens stored, user set in Redux, redirect to "/"

## Login Flow

1. User enters email/phone + password → hits login API
2. **Trusted device**: returns tokens directly → logged in
3. **New device / security check**: backend returns `auth/otp-required`
   - Redux sets `loginStep = "otp"` and `otpRequired = true`
   - If phone was used as identifier → OTP sent automatically
   - If email was used → user asked for their phone number first
4. User verifies OTP → re-submits login with `firebaseIdToken`
5. Tokens stored, redirect happens

## Forgot Password Flow

1. Enter email or phone
2. If phone → OTP sent directly
3. If email → asks for registered phone number → OTP sent
4. Enter OTP → verified
5. Enter new password → reset API called with `firebaseIdToken`
6. Success screen shown, redirect to login

---

## Token Storage Keys (localStorage)

| Key                    | Value              |
|------------------------|--------------------|
| tourde_access_token    | JWT access token   |
| tourde_refresh_token   | JWT refresh token  |
| tourde_firebase_token  | Firebase ID token  |
| tourde_device_id       | Stable device UUID |

---

## Redux State Shape

```js
state.auth = {
  user: null | { id, name, email, phone, role },
  accessToken: string | null,
  isAuthenticated: boolean,
  loading: { signup, login, logout, refresh, resetPassword },
  error: { signup, login, logout, refresh, resetPassword },
  otpRequired: boolean,
  otpReason: "new_device" | "security_check" | null,
  signupStep: "form" | "otp" | "done",
  loginStep: "form" | "otp" | "otp_phone" | "done",
  firebaseIdToken: string | null,
}
```

---

## Things To Do After Setup

1. **Add your logo**: Replace the dummy `<div>` logo in `AuthLayout.jsx` with:
   ```jsx
   import logo from "@/assets/images/logo.png";
   <img src={logo} alt="TourDe North" className="w-8 h-8" />
   ```

2. **Uncomment routes**: In `routes.config.jsx`, uncomment routes as you build feature pages.

3. **Build MainLayout**: Create `/src/layout/main/MainLayout.jsx` with `<Outlet />` and update `routes.config.jsx`.

4. **Build AdminLayout**: Same pattern.

5. **Add `data-theme` toggle**: If you want dark mode support, add a theme toggle that sets `data-theme="dark"` on the root element.