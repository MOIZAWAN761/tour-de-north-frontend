// src/features/messaging/hooks/useConversation.js

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  useGetConversationQuery,
  useSendMessageMutation,
  useMarkConversationAsReadMutation,
} from "@/store/api/messagingApi";
import { getSocket, joinConversation, leaveConversation } from "@/services/socket";

/**
 * Hook for a single conversation (chat window).
 * @param {string|number} sosId - SOS ID (optional, if not using params)
 * @returns {Object} Conversation data, messages, send function, etc.
 */
export function useConversation(sosId) {
  const params = useParams();
  const conversationId = sosId || params.sosId;

  const { user } = useSelector((state) => state.auth);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [socketConnected, setSocketConnected] = useState(false);

  // RTK Query hooks
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetConversationQuery({ sosId: conversationId, page: 1, limit: 100 });

  const [sendMessageMutation, { isLoading: isSending }] = useSendMessageMutation();
  const [markAsRead] = useMarkConversationAsReadMutation();

  // Set messages from query
  useEffect(() => {
    if (data?.data?.messages) {
      setMessages(data.data.messages);
    }
  }, [data]);

  const conversationInfo = data?.data?.conversationInfo;

  // Socket setup
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !conversationId) return;

    // Join conversation room
    joinConversation(conversationId);
    setSocketConnected(true);

    // Listen for new messages
    const handleNewMessage = (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
      // If the message is from the other party and we're currently viewing, mark as read? (handled separately)
    };

    // Listen for message sent (own message confirmation)
    const handleMessageSent = (sentMessage) => {
      // Optional: could update message status if needed
    };

    // Typing indicators
    const handleUserTyping = ({ userId, userName }) => {
      if (userId !== user?.id) {
        setTypingUsers((prev) => ({ ...prev, [userId]: { userId, userName, typing: true }));
      }
    };

    const handleUserStoppedTyping = ({ userId }) => {
      setTypingUsers((prev) => {
        const updated = { ...prev };
        delete updated[userId];
        return updated;
      });
    };

    socket.on("new_message", handleNewMessage);
    socket.on("message_sent", handleMessageSent);
    socket.on("user_typing", handleUserTyping);
    socket.on("user_stopped_typing", handleUserStoppedTyping);

    // Mark conversation as read when opened
    if (conversationId) {
      markAsRead(conversationId);
    }

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("message_sent", handleMessageSent);
      socket.off("user_typing", handleUserTyping);
      socket.off("user_stopped_typing", handleUserStoppedTyping);
      leaveConversation(conversationId);
      setSocketConnected(false);
    };
  }, [conversationId, user?.id, markAsRead]);

  // Send message
  const sendMessage = useCallback(
    async (messageText) => {
      if (!messageText.trim()) return;
      try {
        const result = await sendMessageMutation({
          sosId: conversationId,
          message: messageText,
        }).unwrap();
        // Optimistic update? RTK Query will refetch, but we can also update locally
        // setMessages((prev) => [...prev, result.data]);
        return result;
      } catch (err) {
        toast.error(err?.data?.message || "Failed to send message");
        throw err;
      }
    },
    [conversationId, sendMessageMutation]
  );

  // Typing handlers
  const startTyping = useCallback(() => {
    const socket = getSocket();
    if (socket && socketConnected) {
      socket.emit("typing_start", conversationId);
    }
  }, [conversationId, socketConnected]);

  const stopTyping = useCallback(() => {
    const socket = getSocket();
    if (socket && socketConnected) {
      socket.emit("typing_stop", conversationId);
    }
  }, [conversationId, socketConnected]);

  return {
    conversationId,
    messages,
    conversationInfo,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    sendMessage,
    isSending,
    typingUsers,
    startTyping,
    stopTyping,
    markAsRead,
  };
}