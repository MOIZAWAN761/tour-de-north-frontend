// src/features/auth/services/auth.service.js
import api from "@/services/api";

/* ============================================
   AUTH SERVICE
   - All API calls for authentication
   - Used by auth.slice thunks
============================================ */

export const authService = {
  /* ---------- SIGNUP ---------- */
  async signup({
    name,
    email,
    phone,
    cnic,
    password,
    firebaseIdToken,
    deviceId,
  }) {
    const response = await api.post(
      "/auth/signup",
      {
        name,
        email,
        phone,
        cnic,
        password,
        firebaseIdToken,
      },
      {
        headers: {
          "x-device-id": deviceId,
          "x-platform": detectPlatform(),
        },
      },
    );
    return response.data;
  },

  /* ---------- LOGIN ---------- */
  async login({ identifier, password, deviceId, firebaseIdToken }) {
    const response = await api.post(
      "/auth/login",
      {
        identifier,
        password,
        deviceId,
        ...(firebaseIdToken && { firebaseIdToken }),
      },
      {
        headers: {
          "x-device-id": deviceId,
          "x-platform": detectPlatform(),
        },
      },
    );
    return response.data;
  },

  /* ---------- LOGOUT ---------- */
  async logout({ refreshToken }) {
    const response = await api.post("/auth/logout", { refreshToken });
    return response.data;
  },

  /* ---------- REFRESH TOKEN ---------- */
  async refreshToken({ refreshToken }) {
    const response = await api.post("/auth/refresh-token", { refreshToken });
    return response.data;
  },

  /* ---------- RESET PASSWORD ---------- */
  async resetPassword({ identifier, newPassword, firebaseIdToken }) {
    const response = await api.post("/auth/reset-password", {
      identifier,
      newPassword,
      firebaseIdToken,
    });
    return response.data;
  },

  /* ---------- GET TRUSTED DEVICES ---------- */
  async getTrustedDevices() {
    const response = await api.get("/auth/devices");
    return response.data;
  },

  /* ---------- REMOVE TRUSTED DEVICE ---------- */
  async removeTrustedDevice(deviceId) {
    const response = await api.delete(`/auth/devices/${deviceId}`);
    return response.data;
  },

  /* ---------- GET LOGIN HISTORY ---------- */
  async getLoginHistory(limit = 20) {
    const response = await api.get(`/auth/login-history?limit=${limit}`);
    return response.data;
  },
};

/* ============================================
   HELPERS
============================================ */

// Detect platform for device tracking
function detectPlatform() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Win/i.test(ua)) return "windows";
  if (/Mac/i.test(ua)) return "mac";
  if (/Linux/i.test(ua)) return "linux";
  return "web";
}

/* ============================================
   DEBUG: Log what we're sending to backend
============================================ */
if (import.meta.env.DEV) {
  const originalSignup = authService.signup;
  authService.signup = async function (payload) {
    console.log("📤 [authService.signup] Sending:", {
      body: {
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        cnic: payload.cnic,
        // don't log password
      },
      headers: {
        "x-device-id": payload.deviceId,
        "x-platform": detectPlatform(),
      },
    });
    return originalSignup.call(this, payload);
  };

  const originalLogin = authService.login;
  authService.login = async function (payload) {
    console.log("📤 [authService.login] Sending:", {
      body: {
        identifier: payload.identifier,
        deviceId: payload.deviceId,
        firebaseIdToken: payload.firebaseIdToken ? "present" : "absent",
        // don't log password
      },
      headers: {
        "x-device-id": payload.deviceId,
        "x-platform": detectPlatform(),
      },
    });
    return originalLogin.call(this, payload);
  };
}
// // src/features/auth/services/auth.service.js
// import api from "@/services/api";

// /* ============================================
//    AUTH SERVICE
//    - All API calls for authentication
//    - Used by auth.slice thunks
// ============================================ */

// export const authService = {
//   /* ---------- SIGNUP ---------- */
//   async signup({
//     name,
//     email,
//     phone,
//     cnic,
//     password,
//     firebaseIdToken,
//     deviceId,
//     platform,
//     browserOrModel,
//     ipAddress,
//   }) {
//     const response = await api.post("/auth/signup", {
//       name,
//       email,
//       phone,
//       cnic,
//       password,
//       firebaseIdToken,

//       headers: {
//         "x-device-id": deviceId,
//         "x-platform": detectPlatform(),
//       },
//       browserOrModel,
//       ipAddress,
//     });
//     return response.data;
//   },

//   /* ---------- LOGIN ---------- */
//   async login({ identifier, password, deviceId, firebaseIdToken }) {
//     const response = await api.post(
//       "/auth/login",
//       {
//         identifier,
//         password,
//         deviceId,
//         ...(firebaseIdToken && { firebaseIdToken }),
//       },
//       {
//         headers: {
//           "x-device-id": deviceId,
//           "x-platform": detectPlatform(),
//         },
//       },
//     );
//     return response.data;
//   },

//   /* ---------- LOGOUT ---------- */
//   async logout({ refreshToken }) {
//     const response = await api.post("/auth/logout", { refreshToken });
//     return response.data;
//   },

//   /* ---------- REFRESH TOKEN ---------- */
//   async refreshToken({ refreshToken }) {
//     const response = await api.post("/auth/refresh-token", { refreshToken });
//     return response.data;
//   },

//   /* ---------- RESET PASSWORD ---------- */
//   async resetPassword({ identifier, newPassword, firebaseIdToken }) {
//     const response = await api.post("/auth/reset-password", {
//       identifier,
//       newPassword,
//       firebaseIdToken,
//     });
//     return response.data;
//   },

//   /* ---------- GET TRUSTED DEVICES ---------- */
//   async getTrustedDevices() {
//     const response = await api.get("/auth/devices");
//     return response.data;
//   },

//   /* ---------- REMOVE TRUSTED DEVICE ---------- */
//   async removeTrustedDevice(deviceId) {
//     const response = await api.delete(`/auth/devices/${deviceId}`);
//     return response.data;
//   },

//   /* ---------- GET LOGIN HISTORY ---------- */
//   async getLoginHistory(limit = 20) {
//     const response = await api.get(`/auth/login-history?limit=${limit}`);
//     return response.data;
//   },
// };

// /* ============================================
//    HELPERS
// ============================================ */

// // Detect platform for device tracking
// function detectPlatform() {
//   const ua = navigator.userAgent;
//   if (/Android/i.test(ua)) return "android";
//   if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
//   if (/Win/i.test(ua)) return "windows";
//   if (/Mac/i.test(ua)) return "mac";
//   if (/Linux/i.test(ua)) return "linux";
//   return "web";
// }
