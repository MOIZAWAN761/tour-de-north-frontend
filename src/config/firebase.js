// src/config/firebase.js

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getMessaging, isSupported } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Firebase Auth (always available)
export const auth = getAuth(app);

// ✅ Firebase Messaging (check support first)
export const initializeMessaging = async () => {
  try {
    const supported = await isSupported();

    if (!supported) {
      console.log("⚠️ Firebase Messaging not supported in this browser");
      return null;
    }

    const messaging = getMessaging(app);
    console.log("✅ Firebase Messaging initialized");
    return messaging;
  } catch (error) {
    console.error("❌ Firebase Messaging initialization error:", error);
    return null;
  }
};

export default app;
// // src/config/firebase.js

// import { initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// import { getMessaging, isSupported } from "firebase/messaging";

// const firebaseConfig = {
//   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
//   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
//   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
//   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//   appId: import.meta.env.VITE_FIREBASE_APP_ID,
// };

// // ✅ Initialize Firebase
// const app = initializeApp(firebaseConfig);

// // ✅ Firebase Auth (always available)
// export const auth = getAuth(app);

// // ✅ Firebase Messaging (with support check)
// let messaging = null;

// // Check if messaging is supported (not available in all browsers)
// isSupported()
//   .then((supported) => {
//     if (supported) {
//       messaging = getMessaging(app);
//       console.log("✅ Firebase Messaging is supported");
//     } else {
//       console.log("⚠️ Firebase Messaging is not supported in this browser");
//     }
//   })
//   .catch((error) => {
//     console.error("❌ Error checking Firebase Messaging support:", error);
//   });

// // Export messaging (might be null if not supported)
// export { messaging };

// export default app;
