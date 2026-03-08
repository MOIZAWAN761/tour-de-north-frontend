


// src/services/socket.js

import { io } from "socket.io-client";
import store from "@/store/store";
import { sosApi } from "@/store/api/sosApi";
import { messagingApi } from "@/store/api/messagingApi";
import { notificationApi } from "@/store/api/notificationApi";
import { toast } from "sonner";

let socket = null;

export const initializeSocket = (userId, token) => {
  if (socket) return socket;

  // ✅ FIX: Remove /api from the URL
  const SOCKET_URL = import.meta.env.VITE_API_BASE_URL.replace('/api', '');
  
  console.log("🔌 [Socket] Connecting to:", SOCKET_URL);

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  socket.on("connect", () => {
    console.log("✅ Socket connected:", socket.id);
  });

  socket.on("disconnect", (reason) => {
    console.log("❌ Socket disconnected:", reason);
  });

  socket.on("connect_error", (error) => {
    console.error("❌ Socket connection error:", error.message);
  });

  // ============================================
  // USER SOS EVENTS (emitted to specific user)
  // ============================================

  socket.on("sos_created", (data) => {
    console.log("🚨 SOS created:", data);
    store.dispatch(sosApi.util.invalidateTags(["SOS"]));
    toast.success("SOS sent successfully");
  });

  socket.on("sos_acknowledged", (data) => {
    console.log("✅ SOS acknowledged:", data);
    store.dispatch(
      sosApi.util.invalidateTags([{ type: "SOS", id: data.sosId }]),
    );
    toast.success(`Officer ${data.admin.name} acknowledged your SOS`);
  });

  socket.on("sos_status_updated", (data) => {
    console.log("📝 SOS status updated:", data);
    store.dispatch(
      sosApi.util.invalidateTags([{ type: "SOS", id: data.sosId }]),
    );
    toast.info(data.message || "SOS status updated");
  });

  socket.on("sos_resolved", (data) => {
    console.log("🎉 SOS resolved:", data);
    store.dispatch(
      sosApi.util.invalidateTags([{ type: "SOS", id: data.sosId }]),
    );
    toast.success("Your SOS has been resolved");
  });

  socket.on("sos_address_updated", (data) => {
    console.log("📍 SOS address updated:", data);
    store.dispatch(
      sosApi.util.invalidateTags([{ type: "SOS", id: data.sosId }]),
    );
  });

  // ============================================
  // ADMIN EVENTS (only received if user is admin)
  // ============================================

  socket.on("new_sos", (data) => {
    console.log("🚨 [ADMIN] New SOS alert:", data);
    store.dispatch(sosApi.util.invalidateTags(["AdminSOS", "SOS"]));
    toast.error(`🚨 New SOS from ${data.user.name}`, {
      description: data.emergencyType || "Emergency assistance needed",
      duration: 10000,
    });
  });

  socket.on("sos_claimed", (data) => {
    console.log("✅ [ADMIN] SOS claimed:", data);
    store.dispatch(sosApi.util.invalidateTags(["AdminSOS"]));
  });

  socket.on("sos_context_updated", (data) => {
    console.log("📝 [ADMIN] SOS context updated:", data);
    store.dispatch(
      sosApi.util.invalidateTags([{ type: "SOS", id: data.sosId }, "AdminSOS"]),
    );
  });

  socket.on("sos_address_updated", (data) => {
    console.log("📍 [ADMIN] SOS address updated:", data);
    store.dispatch(
      sosApi.util.invalidateTags([{ type: "SOS", id: data.sosId }, "AdminSOS"]),
    );
  });

  // ============================================
  // ADMIN VIEWING (real-time presence)
  // ============================================

  socket.on("admin_viewing", (data) => {
    console.log("👁️ Admin is viewing your SOS:", data);
  });

  // ============================================
  // MESSAGING EVENTS
  // ============================================

  socket.on("new_message", (data) => {
    console.log("💬 New message:", data);
    store.dispatch(
      messagingApi.util.invalidateTags([
        "Conversations",
        { type: "Messages", id: data.sosId },
        "MessagesCount",
      ]),
    );

    const currentPath = window.location.pathname;
    if (!currentPath.includes(`/messages/${data.sosId}`)) {
      toast.info(`New message from ${data.message.sender.name}`);
    }
  });

  socket.on("user_typing", (data) => {
    console.log("⌨️ User typing:", data);
  });

  socket.on("user_stopped_typing", (data) => {
    console.log("⏸️ User stopped typing:", data);
  });

  // ============================================
  // NOTIFICATION EVENTS
  // ============================================

  socket.on("notification_received", (data) => {
    console.log("🔔 Notification received:", data);
    store.dispatch(
      notificationApi.util.invalidateTags([
        "Notifications",
        "NotificationsCount",
      ]),
    );

    toast.info(data.title, {
      description: data.body,
    });
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("🔌 Socket disconnected and cleaned up");
  }
};

export const getSocket = () => socket;

// ============================================
// HELPER FUNCTIONS FOR COMPONENTS
// ============================================

export const joinConversation = (sosId) => {
  if (socket && socket.connected) {
    socket.emit("join_conversation", sosId);
    console.log(`📥 Joined conversation: SOS #${sosId}`);
  }
};

export const leaveConversation = (sosId) => {
  if (socket && socket.connected) {
    socket.emit("leave_conversation", sosId);
    console.log(`📤 Left conversation: SOS #${sosId}`);
  }
};

export const startTyping = (sosId) => {
  if (socket && socket.connected) {
    socket.emit("typing_start", sosId);
  }
};

export const stopTyping = (sosId) => {
  if (socket && socket.connected) {
    socket.emit("typing_stop", sosId);
  }
};

export const notifyViewingSos = (sosId) => {
  if (socket && socket.connected) {
    socket.emit("admin_viewing_sos", sosId);
  }
};