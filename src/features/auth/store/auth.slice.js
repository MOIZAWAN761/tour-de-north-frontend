// src/features/auth/store/auth.slice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authService } from "../services/auth.service";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearTokens,
} from "@/utils/token";

/* ============================================
   ASYNC THUNKS
============================================ */

export const signupUser = createAsyncThunk(
  "auth/signup",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authService.signup(payload);
      return data;
    } catch (err) {
      // Connection error: err.response is undefined (server down or network issue)
      if (!err.response) {
        const msg =
          err.code === "ERR_CONNECTION_REFUSED"
            ? "Server is offline. Please contact support or try again later."
            : "Cannot reach server. Please check your internet connection.";
        return rejectWithValue({ message: msg });
      }
      return rejectWithValue(
        err.response?.data || { message: "Signup failed" },
      );
    }
  },
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authService.login(payload);
      console.log("✅ [loginUser thunk] Success:", data);
      return data;
    } catch (err) {
      // Log the raw error so we can see exactly what backend sent
      console.log("❌ [loginUser thunk] Error:", {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
        code: err.code,
      });
      // Connection error: err.response is undefined (server down or network issue)
      if (!err.response) {
        const msg =
          err.code === "ERR_CONNECTION_REFUSED"
            ? "Server is not running. Please try again later."
            : "No internet connection. Please check your network.";
        return rejectWithValue({ message: msg });
      }
      return rejectWithValue(err.response?.data || { message: "Login failed" });
    }
  },
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { getState, rejectWithValue }) => {
    try {
      const refreshToken = getRefreshToken();
      await authService.logout({ refreshToken });
      clearTokens();
    } catch (err) {
      clearTokens(); // Always clear locally even if API fails
      return rejectWithValue(
        err.response?.data || { message: "Logout failed" },
      );
    }
  },
);

export const refreshAccessToken = createAsyncThunk(
  "auth/refreshToken",
  async (_, { rejectWithValue }) => {
    try {
      const refreshToken = getRefreshToken();
      if (!refreshToken) throw new Error("No refresh token");
      const data = await authService.refreshToken({ refreshToken });
      return data;
    } catch (err) {
      clearTokens();
      // Connection error: err.response is undefined
      if (!err.response) {
        const msg =
          err.code === "ERR_CONNECTION_REFUSED"
            ? "Server is offline. Session could not be restored."
            : "Network error. Session could not be restored.";
        return rejectWithValue({ message: msg });
      }
      return rejectWithValue(
        err.response?.data || { message: "Session expired" },
      );
    }
  },
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authService.resetPassword(payload);
      return data;
    } catch (err) {
      // Connection error: err.response is undefined
      if (!err.response) {
        const msg =
          err.code === "ERR_CONNECTION_REFUSED"
            ? "Server is offline. Please try again later."
            : "Network error. Please check your connection.";
        return rejectWithValue({ message: msg });
      }
      return rejectWithValue(
        err.response?.data || { message: "Password reset failed" },
      );
    }
  },
);

/* ============================================
   INITIAL STATE
============================================ */
const initialState = {
  user: null,
  accessToken: getAccessToken() || null,
  isAuthenticated: !!getAccessToken(),
  sessionRestored: false, // tracks whether we've attempted to restore session from localStorage

  // Loading states per action
  loading: {
    signup: false,
    login: false,
    logout: false,
    refresh: false,
    resetPassword: false,
  },

  // Error per action
  error: {
    signup: null,
    login: null,
    logout: null,
    refresh: null,
    resetPassword: null,
  },

  // OTP flow state
  otpRequired: false,
  otpReason: null, // "new_device" | "security_check"

  // Signup step
  signupStep: "form", // "form" | "otp" | "done"
  firebaseIdToken: null, // stored after OTP verification

  // Login step
  loginStep: "form", // "form" | "otp" | "done"
};

/* ============================================
   SLICE
============================================ */
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Manual action to mark session as restored (called when no tokens exist)
    sessionRestored: (state) => {
      state.sessionRestored = true;
    },

    // Set OTP step for signup
    setSignupStep: (state, action) => {
      state.signupStep = action.payload;
    },

    // Store firebase token after OTP verification
    setFirebaseIdToken: (state, action) => {
      state.firebaseIdToken = action.payload;
    },

    // Set OTP step for login
    setLoginStep: (state, action) => {
      state.loginStep = action.payload;
    },

    // Set OTP required (from login response)
    setOtpRequired: (state, action) => {
      state.otpRequired = action.payload.required;
      state.otpReason = action.payload.reason || null;
    },

    // Clear auth errors
    clearAuthErrors: (state) => {
      state.error = {
        signup: null,
        login: null,
        logout: null,
        refresh: null,
        resetPassword: null,
      };
    },

    // Manually set user (e.g. after token refresh)
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },

    // Reset entire auth state
    resetAuth: () => initialState,
  },

  extraReducers: (builder) => {
    /* ---------- SIGNUP ---------- */
    builder
      .addCase(signupUser.pending, (state) => {
        state.loading.signup = true;
        state.error.signup = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading.signup = false;
        state.sessionRestored = true; // user freshly signed up, no need to restore
        const { user, tokens } = action.payload.data;
        state.user = user;
        state.accessToken = tokens.accessToken;
        state.isAuthenticated = true;
        state.signupStep = "done";
        state.firebaseIdToken = null;
        setTokens(tokens.accessToken, tokens.refreshToken);
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading.signup = false;
        state.error.signup = action.payload?.message || "Signup failed";
      });

    /* ---------- LOGIN ---------- */
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading.login = true;
        state.error.login = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading.login = false;
        state.sessionRestored = true; // user freshly logged in, no need to restore
        const { user, tokens } = action.payload.data;
        state.user = user;
        state.accessToken = tokens.accessToken;
        state.isAuthenticated = true;
        state.loginStep = "done";
        state.otpRequired = false;
        setTokens(tokens.accessToken, tokens.refreshToken);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading.login = false;
        const payload = action.payload;

        // Backend signals OTP required
        if (payload?.code === "auth/otp-required") {
          state.otpRequired = true;
          state.otpReason = payload.reason;
          state.loginStep = "otp";
        } else {
          state.error.login = payload?.message || "Login failed";
        }
      });

    /* ---------- LOGOUT ---------- */
    builder
      .addCase(logoutUser.pending, (state) => {
        state.loading.logout = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        return { ...initialState, accessToken: null, isAuthenticated: false };
      })
      .addCase(logoutUser.rejected, (state) => {
        return { ...initialState, accessToken: null, isAuthenticated: false };
      });

    /* ---------- REFRESH TOKEN ---------- */
    builder
      .addCase(refreshAccessToken.pending, (state) => {
        state.loading.refresh = true;
      })
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.loading.refresh = false;
        state.sessionRestored = true;
        console.log(
          "✅ [refreshAccessToken.fulfilled] action.payload:",
          action.payload,
        );

        // Backend returns: { success, message, data: { accessToken, user } }
        const { accessToken, user } = action.payload.data;

        if (!user) {
          console.error("❌ [refreshAccessToken] user is missing in response!");
          console.error("   Full payload:", action.payload);
        }

        state.accessToken = accessToken;
        state.user = user;
        state.isAuthenticated = true;
        setTokens(accessToken, getRefreshToken());
      })
      .addCase(refreshAccessToken.rejected, (state) => {
        state.loading.refresh = false;
        state.sessionRestored = true; // mark restored even on failure so we don't retry infinitely
        state.isAuthenticated = false;
        state.user = null;
        state.accessToken = null;
      });

    /* ---------- RESET PASSWORD ---------- */
    builder
      .addCase(resetPassword.pending, (state) => {
        state.loading.resetPassword = true;
        state.error.resetPassword = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.loading.resetPassword = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading.resetPassword = false;
        state.error.resetPassword =
          action.payload?.message || "Password reset failed";
      });
  },
});

export const {
  sessionRestored,
  setSignupStep,
  setFirebaseIdToken,
  setLoginStep,
  setOtpRequired,
  clearAuthErrors,
  setUser,
  resetAuth,
} = authSlice.actions;

export default authSlice.reducer;
