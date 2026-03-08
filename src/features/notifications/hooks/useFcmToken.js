// src/features/notifications/hooks/useFcmToken.js

import { useEffect, useRef } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { initializeMessaging } from "@/config/firebase";
import { useSaveDeviceTokenMutation } from "@/store/api/notificationApi";
import { getFCMDeviceToken, setFCMDeviceToken } from "@/utils/token";
import { toast } from "sonner";

/**
 * useFCMToken Hook
 *
 * Handles Firebase Cloud Messaging token lifecycle:
 * 1. Request notification permission
 * 2. Get FCM token from Firebase
 * 3. Save token to backend (if new or changed)
 * 4. Save token to localStorage
 * 5. Set up foreground message listener
 * 6. Auto-refresh token if it changes
 */
export function useFCMToken(isAuthenticated) {
  const [saveToken] = useSaveDeviceTokenMutation();
  const messagingRef = useRef(null);
  const tokenCheckIntervalRef = useRef(null);

  useEffect(() => {
    // ✅ Only run when user is authenticated
    if (!isAuthenticated) {
      console.log("⏭️ [FCM] Skipping - user not authenticated");
      return;
    }

    const initializeFCM = async () => {
      try {
        // ✅ Step 1: Check if notifications are supported
        if (!("Notification" in window)) {
          console.log("⚠️ [FCM] Notifications not supported in this browser");
          return;
        }

        // ✅ Step 2: Check permission status
        const currentPermission = Notification.permission;
        console.log("📋 [FCM] Current permission:", currentPermission);

        if (currentPermission === "denied") {
          console.log("❌ [FCM] Permission denied by user");
          return;
        }

        // ✅ Step 3: Request permission if not granted
        let permission = currentPermission;

        if (currentPermission === "default") {
          console.log("📢 [FCM] Requesting notification permission...");
          permission = await Notification.requestPermission();
          console.log("📋 [FCM] Permission response:", permission);

          if (permission === "denied") {
            console.log("❌ [FCM] User denied notification permission");
            return;
          }
        }

        // ✅ Step 4: Initialize Firebase Messaging
        if (permission === "granted") {
          console.log("✅ [FCM] Permission granted, initializing messaging...");

          const messaging = await initializeMessaging();

          if (!messaging) {
            console.log("⚠️ [FCM] Messaging not available");
            return;
          }

          // Store messaging instance for later use
          messagingRef.current = messaging;

          // ✅ Step 5: Get and save FCM token
          await registerFCMToken(messaging);

          // ✅ Step 6: Set up foreground message listener
          setupForegroundMessageListener(messaging);

          // ✅ Step 7: Set up periodic token refresh check
          setupTokenRefreshCheck(messaging);

          console.log("✅ [FCM] Setup complete");
        }
      } catch (error) {
        console.error("❌ [FCM] Initialization error:", error);

        // Log specific error details
        if (error.code) {
          console.error("❌ [FCM] Error code:", error.code);
          console.error("❌ [FCM] Error message:", error.message);
        }
      }
    };

    initializeFCM();

    // Cleanup on unmount or when auth changes
    return () => {
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
        tokenCheckIntervalRef.current = null;
      }
    };
  }, [isAuthenticated, saveToken]);

  /* ============================================
     REGISTER FCM TOKEN
  ============================================ */
  const registerFCMToken = async (messaging) => {
    try {
      // Check if token already exists in localStorage
      const existingToken = getFCMDeviceToken();

      if (existingToken) {
        console.log("✅ [FCM] Token already exists, skipping registration");
        console.log(
          "🔑 [FCM] Existing token:",
          existingToken.substring(0, 20) + "...",
        );
        return;
      }

      // Get VAPID key from environment
      const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

      if (!vapidKey) {
        console.error("❌ [FCM] VAPID key not found in environment variables");
        console.error("💡 [FCM] Add VITE_FIREBASE_VAPID_KEY to your .env file");
        return;
      }

      console.log("🔑 [FCM] Requesting token from Firebase...");

      // Get FCM token
      const token = await getToken(messaging, { vapidKey });

      if (!token) {
        console.log("⚠️ [FCM] No token received from Firebase");
        return;
      }

      console.log("🔑 [FCM] Token obtained:", token.substring(0, 20) + "...");

      // Save token to backend
      try {
        await saveToken({
          token,
          deviceType: "web",
          deviceInfo: {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language,
            screenResolution: `${window.screen.width}x${window.screen.height}`,
          },
        }).unwrap();

        console.log("✅ [FCM] Token saved to backend");
      } catch (error) {
        console.error("❌ [FCM] Failed to save token to backend:", error);
        // Continue anyway - we can retry later
      }

      // Save token to localStorage
      setFCMDeviceToken(token);
      console.log("✅ [FCM] Token saved to localStorage");
    } catch (error) {
      console.error("❌ [FCM] Token registration error:", error);
    }
  };

  /* ============================================
     SETUP FOREGROUND MESSAGE LISTENER
  ============================================ */
  const setupForegroundMessageListener = (messaging) => {
    onMessage(messaging, (payload) => {
      console.log("📨 [FCM] Foreground message received:", payload);

      // Show toast notification
      toast.info(payload.notification?.title || "New Notification", {
        description: payload.notification?.body || "",
        duration: 5000,
      });
    });

    console.log("✅ [FCM] Foreground message listener registered");
  };

  /* ============================================
     SETUP TOKEN REFRESH CHECK
     
     Firebase tokens can change (rare but possible):
     - App reinstalled
     - User clears browser data
     - Token expires (very rare)
     
     This checks periodically and updates backend if token changes
  ============================================ */
  const setupTokenRefreshCheck = (messaging) => {
    const checkTokenRefresh = async () => {
      try {
        const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
        if (!vapidKey) return;

        // Get current token from Firebase
        const currentToken = await getToken(messaging, { vapidKey });

        // Get saved token from localStorage
        const savedToken = getFCMDeviceToken();

        // If token changed, update backend
        if (currentToken && currentToken !== savedToken) {
          console.log("🔄 [FCM] Token changed, updating backend...");

          try {
            await saveToken({
              token: currentToken,
              deviceType: "web",
              deviceInfo: {
                userAgent: navigator.userAgent,
                platform: navigator.platform,
                language: navigator.language,
                screenResolution: `${window.screen.width}x${window.screen.height}`,
              },
            }).unwrap();

            setFCMDeviceToken(currentToken);
            console.log("✅ [FCM] Token updated successfully");
          } catch (error) {
            console.error("❌ [FCM] Failed to update token:", error);
          }
        }
      } catch (error) {
        console.error("❌ [FCM] Token refresh check failed:", error);
      }
    };

    // Check token every hour (tokens rarely change, so this is just a safety check)
    tokenCheckIntervalRef.current = setInterval(
      checkTokenRefresh,
      60 * 60 * 1000,
    );

    console.log("✅ [FCM] Token refresh check scheduled (every 1 hour)");
  };
}
// // src/features/notifications/hooks/useFCMToken.js

// import { useEffect } from "react";
// import { getToken, onMessage } from "firebase/messaging";
// import { initializeMessaging } from "@/config/firebase";
// import { useSaveDeviceTokenMutation } from "@/store/api/notificationApi";
// import { getFCMDeviceToken, setFCMDeviceToken } from "@/utils/token";
// import { toast } from "sonner";

// export function useFCMToken(isAuthenticated) {
//   const [saveToken] = useSaveDeviceTokenMutation();

//   useEffect(() => {
//     // ✅ Only request FCM when user is authenticated
//     if (!isAuthenticated) {
//       console.log("⏭️ [FCM] Skipping - user not authenticated");
//       return;
//     }

//     const requestPermission = async () => {
//       try {
//         // ✅ Step 1: Check if notifications are supported
//         if (!("Notification" in window)) {
//           console.log("⚠️ [FCM] Notifications not supported in this browser");
//           return;
//         }

//         // ✅ Step 2: Check permission status
//         const currentPermission = Notification.permission;
//         console.log("📋 [FCM] Current permission:", currentPermission);

//         if (currentPermission === "denied") {
//           console.log("❌ [FCM] Permission denied by user");
//           return;
//         }

//         // ✅ Step 3: Request permission if not granted
//         let permission = currentPermission;

//         if (currentPermission === "default") {
//           console.log("📢 [FCM] Requesting notification permission...");
//           permission = await Notification.requestPermission();
//           console.log("📋 [FCM] Permission response:", permission);

//           if (permission === "denied") {
//             console.log("❌ [FCM] User denied notification permission");
//             return;
//           }
//         }

//         // ✅ Step 4: Initialize Firebase Messaging
//         if (permission === "granted") {
//           console.log("✅ [FCM] Permission granted, initializing messaging...");

//           const messaging = await initializeMessaging();

//           if (!messaging) {
//             console.log("⚠️ [FCM] Messaging not available");
//             return;
//           }

//           // ✅ Step 5: Check if token already exists
//           const existingToken = getFCMDeviceToken();

//           if (existingToken) {
//             console.log("✅ [FCM] Token already exists, skipping registration");

//             // Still listen for foreground messages
//             onMessage(messaging, (payload) => {
//               console.log("📨 [FCM] Foreground message:", payload);

//               toast.info(payload.notification?.title || "New Notification", {
//                 description: payload.notification?.body || "",
//                 duration: 5000,
//               });
//             });

//             return;
//           }

//           // ✅ Step 6: Get FCM token
//           console.log("🔑 [FCM] Requesting token...");

//           const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

//           if (!vapidKey) {
//             console.error("❌ [FCM] VAPID key not found in environment variables");
//             return;
//           }

//           const token = await getToken(messaging, {
//             vapidKey: vapidKey,
//           });

//           if (!token) {
//             console.log("⚠️ [FCM] No token received");
//             return;
//           }

//           console.log("🔑 [FCM] Token obtained:", token.substring(0, 20) + "...");

//           // ✅ Step 7: Save to backend
//           try {
//             await saveToken({
//               token,
//               deviceType: "web",
//               deviceInfo: {
//                 userAgent: navigator.userAgent,
//                 platform: navigator.platform,
//                 language: navigator.language,
//               },
//             }).unwrap();

//             console.log("✅ [FCM] Token saved to backend");
//           } catch (error) {
//             console.error("❌ [FCM] Failed to save token to backend:", error);
//             // Continue anyway - token can be re-sent later
//           }

//           // ✅ Step 8: Save to localStorage
//           setFCMDeviceToken(token);
//           console.log("✅ [FCM] Token saved to localStorage");

//           // ✅ Step 9: Listen for foreground messages
//           onMessage(messaging, (payload) => {
//             console.log("📨 [FCM] Foreground message:", payload);

//             toast.info(payload.notification?.title || "New Notification", {
//               description: payload.notification?.body || "",
//               duration: 5000,
//             });
//           });

//           console.log("✅ [FCM] Setup complete");
//         }
//       } catch (error) {
//         console.error("❌ [FCM] Error:", error);

//         // Log specific error details
//         if (error.code) {
//           console.error("❌ [FCM] Error code:", error.code);
//           console.error("❌ [FCM] Error message:", error.message);
//         }

//         // Don't show error to user - FCM is optional
//       }
//     };

//     requestPermission();
//   }, [isAuthenticated, saveToken]);
// }

// // // src/features/notifications/hooks/useFCMToken.js

// // import { useEffect } from "react";
// // import { getMessaging, getToken, onMessage } from "firebase/messaging";
// // import { useSaveDeviceTokenMutation } from "@/store/api/notificationApi";
// // import { getFCMDeviceToken, setFCMDeviceToken } from "@/utils/token";
// // import { toast } from "sonner";

// // export function useFCMToken(isAuthenticated) {
// //   const [saveToken] = useSaveDeviceTokenMutation();

// //   useEffect(() => {
// //     // ✅ Only request FCM when user is authenticated
// //     if (!isAuthenticated) {
// //       console.log("⏭️ Skipping FCM - user not authenticated");
// //       return;
// //     }

// //     const requestPermission = async () => {
// //       try {
// //         // ✅ Check if permission already granted/denied
// //         const currentPermission = Notification.permission;

// //         if (currentPermission === "denied") {
// //           console.log("❌ Notification permission denied by user");
// //           return;
// //         }

// //         if (currentPermission === "default") {
// //           console.log("📢 Requesting notification permission...");
// //           const permission = await Notification.requestPermission();

// //           if (permission === "denied") {
// //             console.log("❌ User denied notification permission");
// //             return;
// //           }
// //         }

// //         // ✅ Permission is granted
// //         if (
// //           currentPermission === "granted" ||
// //           Notification.permission === "granted"
// //         ) {
// //           const messaging = getMessaging();

// //           // Check if we already have a token saved
// //           const existingToken = getFCMDeviceToken();

// //           if (existingToken) {
// //             console.log("✅ FCM token already exists, skipping registration");

// //             // Still listen for foreground messages
// //             onMessage(messaging, (payload) => {
// //               console.log("📨 Foreground message:", payload);
// //               toast.info(payload.notification.title, {
// //                 description: payload.notification.body,
// //               });
// //             });
// //             return;
// //           }

// //           // Get new token
// //           const token = await getToken(messaging, {
// //             vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
// //           });

// //           if (token) {
// //             console.log(
// //               "🔑 FCM Token obtained:",
// //               token.substring(0, 20) + "...",
// //             );

// //             // Save to backend
// //             await saveToken({
// //               token,
// //               deviceType: "web",
// //               deviceInfo: {
// //                 userAgent: navigator.userAgent,
// //                 platform: navigator.platform,
// //               },
// //             }).unwrap();

// //             // Save to localStorage
// //             setFCMDeviceToken(token);
// //             console.log("✅ FCM token saved to backend and localStorage");

// //             // Listen for foreground messages
// //             onMessage(messaging, (payload) => {
// //               console.log("📨 Foreground message:", payload);
// //               toast.info(payload.notification.title, {
// //                 description: payload.notification.body,
// //               });
// //             });
// //           }
// //         }
// //       } catch (error) {
// //         console.error("❌ FCM initialization error:", error);
// //         // Don't show toast error to user - this is optional feature
// //       }
// //     };

// //     requestPermission();
// //   }, [isAuthenticated, saveToken]);
// // }
