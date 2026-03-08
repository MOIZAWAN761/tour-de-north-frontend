// src/utils/navigation.js

/* ============================================
   NAVIGATION UTILITY
   - Allows imperative navigation from outside React components
   - Used by axios interceptor for redirects
   - Must call setNavigate() from your Router component
============================================ */

let _navigate = null;

export const setNavigate = (navigateFn) => {
  _navigate = navigateFn;
};

export const navigate = (path, options) => {
  if (_navigate) {
    _navigate(path, options);
  } else {
    // Fallback: hard redirect
    window.location.href = path;
  }
};
