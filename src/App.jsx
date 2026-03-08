// src/App.jsx
import { useEffect, Suspense } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Routes, Route, useNavigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { clearError } from "./store/error.slice";
import {
  refreshAccessToken,
  sessionRestored,
} from "./features/auth/store/auth.slice";
import { getRefreshToken, getAccessToken } from "./utils/token";
import { setNavigate } from "./utils/navigation";
import { routes } from "./routes/routes.config";
import ErrorPage from "./pages/ErrorPage";
import { initializeSocket, disconnectSocket } from "@/services/socket";
import { useFCMToken } from "./features/notifications/hooks/useFcmToken";

/* ============================================
   APP ROOT
   - Handles global error display
   - Restores auth session on refresh
   - Dynamically renders routes from config
   - Initializes Socket + FCM when authenticated
============================================ */
export default function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const error = useSelector((state) => state.error);
  const { user, accessToken, isAuthenticated } = useSelector((state) => state.auth);

  /* ---------- Inject navigate for axios interceptor ---------- */
  useEffect(() => {
    setNavigate(navigate);
  }, [navigate]);

  /* ---------- Restore session on page refresh ---------- */
  useEffect(() => {
    const accessToken = getAccessToken();
    const refreshToken = getRefreshToken();

    console.log("🔄 [App] Session restore check:", {
      hasAccessToken: !!accessToken,
      hasRefreshToken: !!refreshToken,
      currentUser: user,
    });

    // Case 1: No tokens at all → mark session as restored (user is logged out)
    if (!accessToken && !refreshToken) {
      console.log("🔄 [App] No tokens found. User is logged out.");
      dispatch(sessionRestored());
      return;
    }

    // Case 2: No access token but have refresh → refresh to get new access + user
    if (!accessToken && refreshToken) {
      console.log(
        "🔄 [App] No access token. Dispatching refreshAccessToken...",
      );
      dispatch(refreshAccessToken());
      return;
    }

    // Case 3: Access token exists but user is null (hard refresh scenario)
    if (accessToken && !user && refreshToken) {
      console.log(
        "🔄 [App] Access token exists but user is null. Refreshing to restore user...",
      );
      dispatch(refreshAccessToken());
      return;
    }

    // Case 4: Have access token AND user is already loaded (no action needed)
    if (accessToken && user) {
      console.log("✅ [App] Session already restored");
      dispatch(sessionRestored());
    }
  }, [dispatch, user]);

  /* ---------- Socket connection management ---------- */
  useEffect(() => {
    console.log("🔍 [App] Socket useEffect triggered:", {
      isAuthenticated,
      userId: user?.id,
      hasToken: !!accessToken,
      userName: user?.name,
    });

    if (isAuthenticated && user?.id && accessToken) {
      console.log(
        `🔌 [App] Initializing socket for user: ${user.name} (ID: ${user.id})`,
      );
      initializeSocket(user.id, accessToken);
    } else {
      console.log("⏭️ [App] Skipping socket initialization:", {
        isAuthenticated,
        hasUserId: !!user?.id,
        hasToken: !!accessToken,
      });
    }

    return () => {
      if (!isAuthenticated) {
        console.log("🔌 [App] Disconnecting socket (cleanup)");
        disconnectSocket();
      }
    };
  }, [isAuthenticated, user?.id, accessToken]);

  /* ---------- FCM Token (only when authenticated) ---------- */
  useFCMToken(isAuthenticated);

  const handleClearError = () => dispatch(clearError());

  /* ---------- Global error page ---------- */
  if (error.status) {
    return (
      <ErrorPage
        status={error.status}
        title={error.title}
        message={error.message}
        onBack={handleClearError}
      />
    );
  }

  /* ---------- Main app ---------- */
  return (
    <TooltipProvider delayDuration={300}>
      <div
        className="min-h-screen bg-theme text-theme transition-colors"
        data-theme="light"
      >
        <Suspense fallback={<AppLoader />}>
          <Routes>{renderRoutes(routes)}</Routes>
        </Suspense>
        <Toaster position="top-right" richColors closeButton />
      </div>
    </TooltipProvider>
  );
}

/* ============================================
   RECURSIVE ROUTE RENDERER
============================================ */
function renderRoutes(routeList) {
  return routeList.map((route, index) => {
    if (route.children) {
      return (
        <Route key={index} path={route.path} element={route.element}>
          {renderRoutes(route.children)}
        </Route>
      );
    }

    return (
      <Route
        key={index}
        path={route.path}
        index={route.index}
        element={route.element}
      />
    );
  });
}

/* ============================================
   LOADING FALLBACK
============================================ */
function AppLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-theme">
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
          style={{
            borderColor: "var(--primary)",
            borderTopColor: "transparent",
          }}
        />
        <p className="text-sm text-muted font-medium">Loading...</p>
      </div>
    </div>
  );
}

// // src/App.jsx
// import { useEffect, Suspense } from "react";
// import { useSelector, useDispatch } from "react-redux";
// import { Routes, Route, useNavigate } from "react-router-dom";
// import { Toaster } from "@/components/ui/sonner";
// import { TooltipProvider } from "@/components/ui/tooltip";
// import { clearError } from "./store/error.slice";
// import {
//   refreshAccessToken,
//   sessionRestored,
// } from "./features/auth/store/auth.slice";
// import { getRefreshToken, getAccessToken } from "./utils/token";
// import { setNavigate } from "./utils/navigation";
// import { routes } from "./routes/routes.config";
// import ErrorPage from "./pages/ErrorPage";
// import { initializeSocket, disconnectSocket } from "@/services/socket";
// import { useFCMToken } from "./features/notifications/hooks/useFcmToken";

// /* ============================================
//    APP ROOT
//    - Handles global error display
//    - Restores auth session on refresh
//    - Dynamically renders routes from config
//    - Initializes Socket + FCM when authenticated
// ============================================ */
// export default function App() {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const error = useSelector((state) => state.error);
//   const { user, token, isAuthenticated } = useSelector((state) => state.auth);

//   /* ---------- Inject navigate for axios interceptor ---------- */
//   useEffect(() => {
//     setNavigate(navigate);
//   }, [navigate]);

//   /* ---------- Restore session on page refresh ---------- */
//   useEffect(() => {
//     const accessToken = getAccessToken();
//     const refreshToken = getRefreshToken();

//     console.log("🔄 [App] Session restore check:", {
//       hasAccessToken: !!accessToken,
//       hasRefreshToken: !!refreshToken,
//       currentUser: user,
//     });

//     // Case 1: No tokens at all → mark session as restored (user is logged out)
//     if (!accessToken && !refreshToken) {
//       console.log("🔄 [App] No tokens found. User is logged out.");
//       dispatch(sessionRestored());
//       return;
//     }

//     // Case 2: No access token but have refresh → refresh to get new access + user
//     if (!accessToken && refreshToken) {
//       console.log(
//         "🔄 [App] No access token. Dispatching refreshAccessToken...",
//       );
//       dispatch(refreshAccessToken());
//       return;
//     }

//     // Case 3: Access token exists but user is null (hard refresh scenario)
//     if (accessToken && !user && refreshToken) {
//       console.log(
//         "🔄 [App] Access token exists but user is null. Refreshing to restore user...",
//       );
//       dispatch(refreshAccessToken());
//       return;
//     }

//     // Case 4: Have access token AND user is already loaded (no action needed)
//     if (accessToken && user) {
//       console.log("✅ [App] Session already restored");
//       dispatch(sessionRestored());
//     }
//   }, [dispatch, user]);

//   /* ---------- Socket connection management ---------- */
//   useEffect(() => {
//     if (isAuthenticated && user?.id && token) {
//       console.log("🔌 [App] Initializing socket for user:", user.id);
//       initializeSocket(user.id, token);
//     }

//     return () => {
//       console.log("🔌 [App] Disconnecting socket");
//       disconnectSocket();
//     };
//   }, [isAuthenticated, user?.id, token]);

//   /* ---------- FCM Token (only when authenticated) ---------- */
//   useFCMToken(isAuthenticated);

//   const handleClearError = () => dispatch(clearError());

//   /* ---------- Global error page ---------- */
//   if (error.status) {
//     return (
//       <ErrorPage
//         status={error.status}
//         title={error.title}
//         message={error.message}
//         onBack={handleClearError}
//       />
//     );
//   }

//   /* ---------- Main app ---------- */
//   return (
//     <TooltipProvider delayDuration={300}>
//       <div
//         className="min-h-screen bg-theme text-theme transition-colors"
//         data-theme="light"
//       >
//         <Suspense fallback={<AppLoader />}>
//           <Routes>{renderRoutes(routes)}</Routes>
//         </Suspense>
//         <Toaster position="top-right" richColors closeButton />
//       </div>
//     </TooltipProvider>
//   );
// }

// /* ============================================
//    RECURSIVE ROUTE RENDERER
// ============================================ */
// function renderRoutes(routeList) {
//   return routeList.map((route, index) => {
//     if (route.children) {
//       return (
//         <Route key={index} path={route.path} element={route.element}>
//           {renderRoutes(route.children)}
//         </Route>
//       );
//     }

//     return (
//       <Route
//         key={index}
//         path={route.path}
//         index={route.index}
//         element={route.element}
//       />
//     );
//   });
// }

// /* ============================================
//    LOADING FALLBACK
// ============================================ */
// function AppLoader() {
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-theme">
//       <div className="flex flex-col items-center gap-4">
//         <div
//           className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
//           style={{
//             borderColor: "var(--primary)",
//             borderTopColor: "transparent",
//           }}
//         />
//         <p className="text-sm text-muted font-medium">Loading...</p>
//       </div>
//     </div>
//   );
// }

// // // src/App.jsx
// // import { useEffect, Suspense } from "react";
// // import { useSelector, useDispatch } from "react-redux";
// // import { Routes, Route, useNavigate } from "react-router-dom";
// // import { clearError } from "./store/error.slice";
// // import { refreshAccessToken, sessionRestored } from "./features/auth/store/auth.slice";
// // import { getRefreshToken, getAccessToken } from "./utils/token";
// // import { setNavigate } from "./utils/navigation";
// // import { routes } from "./routes/routes.config";
// // import ErrorPage from "./pages/ErrorPage";
// // import { TooltipProvider } from "./components/ui/tooltip";
// //  import { initializeSocket, disconnectSocket } from "@/services/socket";

// // /* ============================================
// //    APP ROOT
// //    - Handles global error display
// //    - Restores auth session on refresh
// //    - Dynamically renders routes from config
// // ============================================ */
// // export default function App() {
// //   const dispatch = useDispatch();
// //   const navigate = useNavigate();
// //   const error = useSelector((state) => state.error);
// //   const { user } = useSelector((state) => state.auth);

// //   /* ---------- Inject navigate for axios interceptor ---------- */
// //   useEffect(() => {
// //     setNavigate(navigate);
// //   }, [navigate]);

// //   /* ---------- Restore session on page refresh ---------- */
// //   useEffect(() => {
// //     const accessToken = getAccessToken();
// //     const refreshToken = getRefreshToken();

// //     console.log("🔄 [App] Session restore check:", {
// //       hasAccessToken: !!accessToken,
// //       hasRefreshToken: !!refreshToken,
// //       currentUser: user,
// //     });

// //     // Case 1: No tokens at all → mark session as restored (user is logged out)
// //     if (!accessToken && !refreshToken) {
// //       console.log("🔄 [App] No tokens found. User is logged out.");
// //       dispatch(sessionRestored());
// //       return;
// //     }

// //     // Case 2: No access token but have refresh → refresh to get new access + user
// //     if (!accessToken && refreshToken) {
// //       console.log("🔄 [App] No access token. Dispatching refreshAccessToken...");
// //       dispatch(refreshAccessToken());
// //       return;
// //     }

// //     // Case 3: Access token exists but user is null (hard refresh scenario)
// //     // Redux state was reset but localStorage still has tokens
// //     // Need to restore user from backend using the existing access token
// //     if (accessToken && !user && refreshToken) {
// //       console.log("🔄 [App] Access token exists but user is null. Refreshing to restore user...");
// //       dispatch(refreshAccessToken());
// //       return;
// //     }

// //     // Case 4: Have access token AND user is already loaded (no action needed)
// //     if (accessToken && user) {
// //       console.log("✅ [App] Session already restored");
// //       dispatch(sessionRestored());
// //     }
// //   }, [dispatch, user]);

// //   const handleClearError = () => dispatch(clearError());

// //   /* ---------- Global error page ---------- */
// //   if (error.status) {
// //     return (
// //       <ErrorPage
// //         status={error.status}
// //         title={error.title}
// //         message={error.message}
// //         onBack={handleClearError}
// //       />
// //     );
// //   }

// //   /* ---------- Main app ---------- */
// //   return (
// //     <TooltipProvider delayDuration={300}>
// //       <div
// //         className="min-h-screen bg-theme text-theme transition-colors"
// //         data-theme="light"
// //       >
// //         <Suspense fallback={<AppLoader />}>
// //           <Routes>{renderRoutes(routes)}</Routes>
// //         </Suspense>
// //       </div>
// //     </TooltipProvider>
// //   );
// // }

// // /* ============================================
// //    RECURSIVE ROUTE RENDERER
// //    - Handles nested routes from config
// // ============================================ */
// // function renderRoutes(routeList) {
// //   return routeList.map((route, index) => {
// //     if (route.children) {
// //       return (
// //         <Route key={index} path={route.path} element={route.element}>
// //           {renderRoutes(route.children)}
// //         </Route>
// //       );
// //     }

// //     return (
// //       <Route
// //         key={index}
// //         path={route.path}
// //         index={route.index}
// //         element={route.element}
// //       />
// //     );
// //   });
// // }

// // /* ============================================
// //    LOADING FALLBACK
// //    - Shown while lazy routes load
// // ============================================ */
// // function AppLoader() {
// //   return (
// //     <div className="min-h-screen flex items-center justify-center bg-theme">
// //       <div className="flex flex-col items-center gap-4">
// //         <div
// //           className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
// //           style={{ borderColor: "var(--primary)", borderTopColor: "transparent" }}
// //         />
// //         <p className="text-sm text-muted font-medium">Loading...</p>
// //       </div>
// //     </div>
// //   );
// // }

// // // // src/App.jsx
// // // import { useEffect, Suspense } from "react";
// // // import { useSelector, useDispatch } from "react-redux";
// // // import { Routes, Route, useNavigate } from "react-router-dom";
// // // import { clearError } from "./store/error.slice";
// // // import { refreshAccessToken } from "./features/auth/store/auth.slice";
// // // import { getRefreshToken, getAccessToken } from "./utils/token";
// // // import { setNavigate } from "./utils/navigation";
// // // import { routes } from "./routes/routes.config";
// // // import ErrorPage from "./pages/ErrorPage";

// // // /* ============================================
// // //    APP ROOT
// // //    - Handles global error display
// // //    - Restores auth session on refresh
// // //    - Dynamically renders routes from config
// // // ============================================ */
// // // export default function App() {
// // //   const dispatch = useDispatch();
// // //   const navigate = useNavigate();
// // //   const error = useSelector((state) => state.error);
// // //   const user=useSelector((state)=>state.auth)

// // //   /* ---------- Inject navigate for axios interceptor ---------- */
// // //   useEffect(() => {
// // //     setNavigate(navigate);
// // //   }, [navigate]);

// // //   /* ---------- Restore session on page refresh ---------- */
// // //   useEffect(() => {
// // //     const accessToken = getAccessToken();
// // //     const refreshToken = getRefreshToken();

// // //     console.log("🔄 [App] Session restore check:", {
// // //       hasAccessToken: !!accessToken,
// // //       hasRefreshToken: !!refreshToken,
// // //       currentUser: user,
// // //     });

// // //     // Case 1: No access token but have refresh → refresh to get new access + user
// // //     if (!accessToken && refreshToken) {
// // //       console.log(
// // //         "🔄 [App] No access token. Dispatching refreshAccessToken...",
// // //       );
// // //       dispatch(refreshAccessToken());
// // //       return;
// // //     }

// // //     // Case 2: Access token exists but user is null (hard refresh scenario)
// // //     // Redux state was reset but localStorage still has tokens
// // //     // Need to restore user from backend using the existing access token
// // //     if (accessToken && !user && refreshToken) {
// // //       console.log(
// // //         "🔄 [App] Access token exists but user is null. Refreshing to restore user...",
// // //       );
// // //       dispatch(refreshAccessToken());
// // //     }
// // //   }, [dispatch, user]);

// // //   const handleClearError = () => dispatch(clearError());

// // //   /* ---------- Global error page ---------- */
// // //   if (error.status) {
// // //     return (
// // //       <ErrorPage
// // //         status={error.status}
// // //         title={error.title}
// // //         message={error.message}
// // //         onBack={handleClearError}
// // //       />
// // //     );
// // //   }

// // //   /* ---------- Main app ---------- */
// // //   return (
// // //     <div
// // //       className="min-h-screen bg-theme text-theme transition-colors"
// // //       data-theme="light"
// // //     >
// // //       <Suspense fallback={<AppLoader />}>
// // //         <Routes>{renderRoutes(routes)}</Routes>
// // //       </Suspense>
// // //     </div>
// // //   );
// // // }

// // // /* ============================================
// // //    RECURSIVE ROUTE RENDERER
// // //    - Handles nested routes from config
// // // ============================================ */
// // // function renderRoutes(routeList) {
// // //   return routeList.map((route, index) => {
// // //     if (route.children) {
// // //       return (
// // //         <Route key={index} path={route.path} element={route.element}>
// // //           {renderRoutes(route.children)}
// // //         </Route>
// // //       );
// // //     }

// // //     return (
// // //       <Route
// // //         key={index}
// // //         path={route.path}
// // //         index={route.index}
// // //         element={route.element}
// // //       />
// // //     );
// // //   });
// // // }

// // // /* ============================================
// // //    LOADING FALLBACK
// // //    - Shown while lazy routes load
// // // ============================================ */
// // // function AppLoader() {
// // //   return (
// // //     <div className="min-h-screen flex items-center justify-center bg-theme">
// // //       <div className="flex flex-col items-center gap-4">
// // //         <div
// // //           className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
// // //           style={{
// // //             borderColor: "var(--primary)",
// // //             borderTopColor: "transparent",
// // //           }}
// // //         />
// // //         <p className="text-sm text-muted font-medium">Loading...</p>
// // //       </div>
// // //     </div>
// // //   );
// // // }
// // // src/App.jsx
// // import { useEffect, Suspense } from "react";
// // import { useSelector, useDispatch } from "react-redux";
// // import { Routes, Route, useNavigate } from "react-router-dom";
// // import { clearError } from "./store/error.slice";
// // import { refreshAccessToken } from "./features/auth/store/auth.slice";
// // import { getRefreshToken, getAccessToken } from "./utils/token";
// // import { setNavigate } from "./utils/navigation";
// // import { routes } from "./routes/routes.config";
// // import ErrorPage from "./pages/ErrorPage";

// // /* ============================================
// //    APP ROOT
// //    - Handles global error display
// //    - Restores auth session on refresh
// //    - Dynamically renders routes from config
// // ============================================ */
// // export default function App() {
// //   const dispatch = useDispatch();
// //   const navigate = useNavigate();
// //   const error = useSelector((state) => state.error);
// //   const { user } = useSelector((state) => state.auth);

// //   /* ---------- Inject navigate for axios interceptor ---------- */
// //   useEffect(() => {
// //     setNavigate(navigate);
// //   }, [navigate]);

// //   /* ---------- Restore session on page refresh ---------- */
// //   useEffect(() => {
// //     const accessToken = getAccessToken();
// //     const refreshToken = getRefreshToken();

// //     console.log("🔄 [App] Session restore check:", {
// //       hasAccessToken: !!accessToken,
// //       hasRefreshToken: !!refreshToken,
// //       currentUser: user,
// //     });

// //     // Case 1: No access token but have refresh → refresh to get new access + user
// //     if (!accessToken && refreshToken) {
// //       console.log("🔄 [App] No access token. Dispatching refreshAccessToken...");
// //       dispatch(refreshAccessToken());
// //       return;
// //     }

// //     // Case 2: Access token exists but user is null (hard refresh scenario)
// //     // Redux state was reset but localStorage still has tokens
// //     // Need to restore user from backend using the existing access token
// //     if (accessToken && !user && refreshToken) {
// //       console.log("🔄 [App] Access token exists but user is null. Refreshing to restore user...");
// //       dispatch(refreshAccessToken());
// //     }
// //   }, [dispatch, user]);

// //   const handleClearError = () => dispatch(clearError());

// //   /* ---------- Global error page ---------- */
// //   if (error.status) {
// //     return (
// //       <ErrorPage
// //         status={error.status}
// //         title={error.title}
// //         message={error.message}
// //         onBack={handleClearError}
// //       />
// //     );
// //   }

// //   /* ---------- Main app ---------- */
// //   return (
// //     <div
// //       className="min-h-screen bg-theme text-theme transition-colors"
// //       data-theme="light"
// //     >
// //       <Suspense fallback={<AppLoader />}>
// //         <Routes>
// //           {renderRoutes(routes)}
// //         </Routes>
// //       </Suspense>
// //     </div>
// //   );
// // }

// // /* ============================================
// //    RECURSIVE ROUTE RENDERER
// //    - Handles nested routes from config
// // ============================================ */
// // function renderRoutes(routeList) {
// //   return routeList.map((route, index) => {
// //     if (route.children) {
// //       return (
// //         <Route key={index} path={route.path} element={route.element}>
// //           {renderRoutes(route.children)}
// //         </Route>
// //       );
// //     }

// //     return (
// //       <Route
// //         key={index}
// //         path={route.path}
// //         index={route.index}
// //         element={route.element}
// //       />
// //     );
// //   });
// // }

// // /* ============================================
// //    LOADING FALLBACK
// //    - Shown while lazy routes load
// // ============================================ */
// // function AppLoader() {
// //   return (
// //     <div className="min-h-screen flex items-center justify-center bg-theme">
// //       <div className="flex flex-col items-center gap-4">
// //         <div
// //           className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
// //           style={{ borderColor: "var(--primary)", borderTopColor: "transparent" }}
// //         />
// //         <p className="text-sm text-muted font-medium">Loading...</p>
// //       </div>
// //     </div>
// //   );
// // }
