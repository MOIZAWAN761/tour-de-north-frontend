// public/firebase-messaging-sw.js
// Firebase Cloud Messaging Service Worker

// ✅ Import Firebase scripts (must be first)
importScripts(
  "https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js",
);

// ✅ Initialize Firebase
// REPLACE these values with your actual Firebase config from Firebase Console
firebase.initializeApp({
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
});

// ✅ Get messaging instance
const messaging = firebase.messaging();

// ✅ Handle background messages (when app is closed or in background)
messaging.onBackgroundMessage(function (payload) {
  console.log("[SW] Background message received:", payload);

  const notificationTitle = payload.notification?.title || "New Notification";
  const notificationOptions = {
    body: payload.notification?.body || "",
    icon: "/logo.png",
    badge: "/badge.png",
    data: payload.data || {},
    tag: payload.data?.notification_id || "default",
    requireInteraction: payload.data?.priority === "urgent",
  };

  return self.registration.showNotification(
    notificationTitle,
    notificationOptions,
  );
});

// ✅ Handle notification click
self.addEventListener("notificationclick", function (event) {
  console.log("[SW] Notification clicked:", event);

  event.notification.close();

  // Determine URL to open based on notification data
  let urlToOpen = "/home/notifications";

  if (event.notification.data) {
    const data = event.notification.data;

    // Open specific SOS if notification is about SOS
    if (data.action === "open_sos" && data.sos_id) {
      urlToOpen = "/home/sos/" + data.sos_id;
    }
  }

  // Open or focus window
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(function (clientList) {
        // Check if there's already a window open
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url.indexOf(urlToOpen) >= 0 && "focus" in client) {
            return client.focus();
          }
        }
        // Open new window if none exists
        if (self.clients.openWindow) {
          return self.clients.openWindow(urlToOpen);
        }
      }),
  );
});
