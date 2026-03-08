import { configureStore } from '@reduxjs/toolkit'
import authReducer  from '@/features/auth/store/auth.slice'
import errorReducer from '@/store/error.slice'
import { baseApi } from '@/store/api/baseApi'
import { setupListeners } from "@reduxjs/toolkit/query";


/**
 * Redux Store
 *
 * Slices:
 *   auth   — user session, tokens (unchanged)
 *   error  — global error page state (unchanged)
 *   api    — RTK Query cache (new — covers all feature data)
 *
 * auth and error are identical to before.
 * baseApi adds one reducer + one middleware entry.
 */
const store = configureStore({
  reducer: {
    // ── Existing — untouched ──────────────────────────────
    auth:  authReducer,
    error: errorReducer,

    // ── RTK Query — one key covers all injected feature APIs ─
    [baseApi.reducerPath]: baseApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(baseApi.middleware),
})
setupListeners(store.dispatch);

export default store