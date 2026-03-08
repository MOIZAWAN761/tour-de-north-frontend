// src/utils/token.js

/* ============================================
   TOKEN UTILITIES
   - Store, retrieve, clear JWT tokens
   - Used by auth slice & axios interceptors
============================================ */

const ACCESS_TOKEN_KEY = "tourde_access_token";
const REFRESH_TOKEN_KEY = "tourde_refresh_token";
const FIREBASE_TOKEN_KEY = "tourde_firebase_token";
const FCM_DEVICE_TOKEN_KEY = "tourde_fcm_device_token"; 



/* ---------- FCM DEVICE TOKEN ---------- */ 
export const getFCMDeviceToken = () => {
  return localStorage.getItem(FCM_DEVICE_TOKEN_KEY);
};
export const setFCMDeviceToken = (token) => {
  localStorage.setItem(FCM_DEVICE_TOKEN_KEY, token);
};

export const removeFCMDeviceToken = () => {
  localStorage.removeItem(FCM_DEVICE_TOKEN_KEY);
};

/* ---------- ACCESS TOKEN ---------- */
export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const setAccessToken = (token) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const removeAccessToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
};

/* ---------- REFRESH TOKEN ---------- */
export const getRefreshToken = () => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const setRefreshToken = (token) => {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
};

export const removeRefreshToken = () => {
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

/* ---------- FIREBASE TOKEN (temp until signup completes) ---------- */
export const getFirebaseToken = () => {
  return localStorage.getItem(FIREBASE_TOKEN_KEY);
};

export const setFirebaseToken = (token) => {
  localStorage.setItem(FIREBASE_TOKEN_KEY, token);
};

export const removeFirebaseToken = () => {
  localStorage.removeItem(FIREBASE_TOKEN_KEY);
};

/* ---------- BULK OPERATIONS ---------- */
export const setTokens = (accessToken, refreshToken) => {
  setAccessToken(accessToken);
  setRefreshToken(refreshToken);
};

export const clearTokens = () => {
  removeAccessToken();
  removeRefreshToken();
  removeFirebaseToken();
  removeFCMDeviceToken();
};
