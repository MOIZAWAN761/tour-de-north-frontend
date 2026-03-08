// src/features/messaging/hooks/useUnreadMessagesCount.js

import { useEffect } from "react";
import { useGetUnreadMessagesCountQuery } from "@/store/api/messagingApi";
import { getSocket } from "@/services/socket";

/**
 * Hook to fetch and listen for real-time updates to unread messages count.
 * @returns {Object} { count, isLoading, isError, refetch }
 */
export function useUnreadMessagesCount() {
  const { data, isLoading, isError, refetch } =
    useGetUnreadMessagesCountQuery();

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleUnreadCountUpdated = ({ count }) => {
      // Update RTK Query cache? Instead, we can invalidate the tag, but simpler:
      // we can just refetch.
      refetch();
    };

    socket.on("unread_count_updated", handleUnreadCountUpdated);

    return () => {
      socket.off("unread_count_updated", handleUnreadCountUpdated);
    };
  }, [refetch]);

  return {
    count: data?.data?.count || 0,
    isLoading,
    isError,
    refetch,
  };
}
