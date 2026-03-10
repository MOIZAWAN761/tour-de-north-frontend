



// // src/services/api.js
// import axios from "axios";
// import {
//   getAccessToken,
//   getRefreshToken,
//   setAccessToken,
//   clearTokens,
// } from "@/utils/token";

// import { toast } from "sonner";
// import { navigate } from "@/utils/navigation";

// /* ============================================
//    AXIOS INSTANCE
// ============================================ */
// const api = axios.create({
//   baseURL: "http://localhost:5000/api",
//   headers: { "Content-Type": "application/json" },
//   timeout: 15000,
// });

// /* ============================================
//    REFRESH TOKEN QUEUE
//    - Prevents multiple refresh calls simultaneously
// ============================================ */
// let isRefreshing = false;
// let failedQueue = [];

// const processQueue = (error, token = null) => {
//   failedQueue.forEach((prom) => {
//     if (error) prom.reject(error);
//     else prom.resolve(token);
//   });
//   failedQueue = [];
// };

// /* ============================================
//    REQUEST INTERCEPTOR
//    - Attach access token to every request
// ============================================ */
// api.interceptors.request.use(
//   (config) => {
//     const token = getAccessToken();
//     if (token) {
//       config.headers["Authorization"] = `Bearer ${token}`;
//     }
//     // Debug: log every outgoing request so you can see the full URL
//     console.log(`🌐 [API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
//     if (!config.baseURL) {
//       console.error("❌ [API] baseURL is undefined! Set VITE_API_URL in your .env file.");
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// /* ============================================
//    RESPONSE INTERCEPTOR
//    - Handle 401 → try refresh token
//    - Handle 403, 404, 500+ → global error page
//    - Handle rate limiting (429) → toast warning
// ============================================ */
// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const { default: store } = await import("@/store/store");
// const { setError } = await import("@/store/error.slice");
// const { resetAuth } = await import("@/features/auth/store/auth.slice");
//     const originalRequest = error.config;
//     const status = error.response?.status;
//     const responseData = error.response?.data;

//     /* ---------- 401 - Try refresh ---------- */
//     // Skip refresh for auth routes — a 401 on /auth/login means wrong credentials
//     const isAuthEndpoint = (originalRequest?.url || "").includes("/auth/");
//     if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
//       if (isRefreshing) {
//         // Queue this request until refresh is done
//         return new Promise((resolve, reject) => {
//           failedQueue.push({ resolve, reject });
//         })
//           .then((token) => {
//             originalRequest.headers["Authorization"] = `Bearer ${token}`;
//             return api(originalRequest);
//           })
//           .catch((err) => Promise.reject(err));
//       }

//       originalRequest._retry = true;
//       isRefreshing = true;

//       try {
//         const refreshToken = getRefreshToken();
//         if (!refreshToken) {
//           throw new Error("No refresh token");
//         }

//         const { data } = await axios.post(
//           `${import.meta.env.VITE_API_URL}/auth/refresh-token`,
//           { refreshToken }
//         );

//         const newAccessToken = data.data.accessToken;
//         setAccessToken(newAccessToken);
//         processQueue(null, newAccessToken);
//         isRefreshing = false;

//         originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
//         return api(originalRequest);
//       } catch (refreshError) {
//         processQueue(refreshError, null);
//         isRefreshing = false;
//         clearTokens();

//         // Reset auth state
//         store.dispatch(resetAuth());
//         toast.error("Session expired. Please log in again.");
//         navigate("/auth/login");

//         return Promise.reject(refreshError);
//       }
//     }

//     /* ---------- 429 - Rate Limiting ---------- */
//     if (status === 429) {
//       const message =
//         responseData?.message ||
//         "Too many requests. Please wait a moment and try again.";
//       toast.error(message);
//       return Promise.reject(error);
//     }

//     /* ---------- 400 - Validation / Bad Request ---------- */
//     if (status === 400) {
//       // Let individual components handle validation errors
//       return Promise.reject(error);
//     }

//     /* ---------- 409 - Conflict (user already exists) ---------- */
//     if (status === 409) {
//       return Promise.reject(error);
//     }

//     /* ---------- 403 - Forbidden ---------- */
//     if (status === 403) {
//       // OTP required — backend sends this as 403 with code "auth/otp-required"
//       // Check both top-level and nested in data.data
//       const code = responseData?.code || responseData?.data?.code;
//       console.log("🔒 [API] 403 received. code:", code, "| full response:", responseData);
//       if (code === "auth/otp-required") {
//         return Promise.reject(error);
//       }
//       // All other 403s go to error page
//       store.dispatch(
//         setError({
//           status: 403,
//           title: "Access Denied",
//           message: "You are not authorized to perform this action.",
//         })
//       );
//       return Promise.reject(error);
//     }

//     /* ---------- 404 - Not Found ---------- */
//     if (status === 404) {
//       // Auth routes 404 = wrong VITE_API_URL — pass through, don't show error page
//       const url = originalRequest?.url || "";
//       if (url.includes("/auth/")) {
//         console.error(
//           "❌ [API] 404 on auth route. Check VITE_API_URL in .env" +
//           "   Called: " + (originalRequest?.baseURL || "") + url + "" +
//           "   Expected: http://localhost:PORT/api"
//         );
//         return Promise.reject(error);
//       }
//       store.dispatch(
//         setError({
//           status: 404,
//           title: "Not Found",
//           message: "The requested resource was not found.",
//         })
//       );
//       return Promise.reject(error);
//     }

//     /* ---------- 500+ - Server Error ---------- */
//     if (status >= 500) {
//       store.dispatch(
//         setError({
//           status: 500,
//           title: "Server Error",
//           message: "Something went wrong on our end. Please try again later.",
//         })
//       );
//       return Promise.reject(error);
//     }

//     /* ---------- Network / Unknown ---------- */
//     if (!error.response) {
//       toast.error("Network error. Please check your internet connection.");
//       return Promise.reject(error);
//     }

//     return Promise.reject(error);
//   }
// );

// export default api;
// src/services/api.js
import axios from "axios";
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  clearTokens,
} from "@/utils/token";
// import store from "@/store/store";
// import { setError } from "@/store/error.slice";
// import { resetAuth } from "@/features/auth/store/auth.slice";
import { toast } from "sonner";
import { navigate } from "@/utils/navigation";

/* ============================================
   AXIOS INSTANCE
============================================ */
const api = axios.create({
  baseURL:  import.meta.env.VITE_API_BASE_URL,    // ✅ correct – uses the actual value,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

/* ============================================
   REFRESH TOKEN QUEUE
   - Prevents multiple refresh calls simultaneously
============================================ */
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

/* ============================================
   REQUEST INTERCEPTOR
   - Attach access token to every request
============================================ */
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    // Debug: log every outgoing request so you can see the full URL
    console.log(`🌐 [API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    if (!config.baseURL) {
      console.error("❌ [API] baseURL is undefined! Set VITE_API_URL in your .env file.");
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ============================================
   RESPONSE INTERCEPTOR
   - Handle 401 → try refresh token
   - Handle 403, 404, 500+ → global error page
   - Handle rate limiting (429) → toast warning
============================================ */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { default: store } = await import("@/store/store");
    const { setError } = await import("@/store/error.slice");
    const { resetAuth } = await import("@/features/auth/store/auth.slice");
    const originalRequest = error.config;
    const status = error.response?.status;
    const responseData = error.response?.data;

    /* ---------- 401 - Try refresh ---------- */
    // Skip refresh for auth routes — a 401 on /auth/login means wrong credentials
    const isAuthEndpoint = (originalRequest?.url || "").includes("/auth/");
    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        // Queue this request until refresh is done
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
          throw new Error("No refresh token");
        }

        const { data } = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/auth/refresh-token`,
          { refreshToken },
        );

        const newAccessToken = data.data.accessToken;
        setAccessToken(newAccessToken);
        processQueue(null, newAccessToken);
        isRefreshing = false;

        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        clearTokens();

        // Reset auth state
        store.dispatch(resetAuth());
        toast.error("Session expired. Please log in again.");
        navigate("/auth/login");

        return Promise.reject(refreshError);
      }
    }

    /* ---------- 429 - Rate Limiting ---------- */
    if (status === 429) {
      const message =
        responseData?.message ||
        "Too many requests. Please wait a moment and try again.";
      toast.error(message);
      return Promise.reject(error);
    }

    /* ---------- 400 - Validation / Bad Request ---------- */
    if (status === 400) {
      // Let individual components handle validation errors
      return Promise.reject(error);
    }

    /* ---------- 409 - Conflict (user already exists) ---------- */
    if (status === 409) {
      return Promise.reject(error);
    }

    /* ---------- 403 - Forbidden ---------- */
    if (status === 403) {
      // OTP required — backend sends this as 403 with code "auth/otp-required"
      // Check both top-level and nested in data.data
      const code = responseData?.code || responseData?.data?.code;
      console.log("🔒 [API] 403 received. code:", code, "| full response:", responseData);
      if (code === "auth/otp-required") {
        return Promise.reject(error);
      }
      // All other 403s go to error page
      store.dispatch(
        setError({
          status: 403,
          title: "Access Denied",
          message: "You are not authorized to perform this action.",
        })
      );
      return Promise.reject(error);
    }

    /* ---------- 404 - Not Found ---------- */
    if (status === 404) {
      // Auth routes 404 = wrong VITE_API_URL — pass through, don't show error page
      const url = originalRequest?.url || "";
      if (url.includes("/auth/")) {
        console.error(
          "❌ [API] 404 on auth route. Check VITE_API_URL in .env" +
            "   Called: " +
            (originalRequest?.baseURL || "") +
            url +
            "" +
            "   Expected: ${`import.meta.env.VITE_API_BASE_URL`}",
        );
        return Promise.reject(error);
      }
      store.dispatch(
        setError({
          status: 404,
          title: "Not Found",
          message: "The requested resource was not found.",
        })
      );
      return Promise.reject(error);
    }

    /* ---------- 500+ - Server Error ---------- */
    if (status >= 500) {
      store.dispatch(
        setError({
          status: 500,
          title: "Server Error",
          message: "Something went wrong on our end. Please try again later.",
        })
      );
      return Promise.reject(error);
    }

    /* ---------- Network / Connection Error ---------- */
    if (!error.response) {
      const errorCode = error.code;
      let message;
      
      if (errorCode === "ERR_CONNECTION_REFUSED") {
        message = "Server is not responding. Please ensure the backend is running.";
      } else if (errorCode === "ERR_NETWORK") {
        message = "Network error. Please check your internet connection.";
      } else if (errorCode === "ECONNABORTED") {
        message = "Request timeout. The server took too long to respond.";
      } else {
        message = "Cannot reach the server. Please try again.";
      }
      
      console.error("🌐 [API] Connection error:", {
        code: errorCode,
        message: error.message,
        url: error.config?.url,
      });
      
      toast.error(message);
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;