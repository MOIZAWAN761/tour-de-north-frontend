// src/features/notifications/hooks/useUnreadCount.js

import { useGetUnreadNotificationsCountQuery } from "@/store/api/notificationApi";

/**
 * Lightweight hook to get unread notification counts (for bell icon).
 * @returns {Object} Unread counts object and loading state.
 */
export function useUnreadCount() {
  const { data, isLoading, isError, refetch } =
    useGetUnreadNotificationsCountQuery();

  const counts = data?.data || {
    sos: 0,
    traffic: 0,
    weather: 0,
    guideline: 0,
    system: 0,
    total: 0,
  };

  return {
    ...counts,
    isLoading,
    isError,
    refetch,
  };
}
