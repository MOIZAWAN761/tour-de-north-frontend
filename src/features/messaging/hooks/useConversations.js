// src/features/messaging/hooks/useConversations.js

import { useCallback } from "react";
import { toast } from "sonner";
import {
  useGetConversationsQuery,
  useMarkConversationAsReadMutation,
} from "@/store/api/messagingApi";

/**
 * Hook for fetching and managing conversations list.
 * @param {number} page - Page number (default 1)
 * @param {number} limit - Items per page (default 50)
 * @returns {Object} Conversations data and helpers
 */
export function useConversations(page = 1, limit = 50) {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetConversationsQuery({ page, limit });

  const [markAsRead, { isLoading: isMarkingRead }] =
    useMarkConversationAsReadMutation();

  const conversations = data?.data || [];

  const handleMarkAsRead = useCallback(
    async (sosId) => {
      try {
        await markAsRead(sosId).unwrap();
      } catch (err) {
        toast.error(err?.data?.message || "Failed to mark as read");
      }
    },
    [markAsRead],
  );

  return {
    conversations,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    markAsRead: handleMarkAsRead,
    isMarkingRead,
  };
}
