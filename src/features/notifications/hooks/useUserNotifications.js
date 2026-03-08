// src/features/notifications/hooks/useUserNotifications.js

import { useCallback } from "react";
import { toast } from "sonner";
import {
  useGetMyNotificationsQuery,
  useGetUnreadNotificationsCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
} from "@/store/api/notificationApi";

/**
 * Hook for user notifications – list, unread count, mark as read, etc.
 * @param {string} category - Filter by category (all, sos, traffic, weather, guideline, system)
 * @param {number} limit - Number of notifications to fetch (default 50)
 * @returns {Object} Notifications data and methods
 */
export function useUserNotifications(category = "all", limit = 50) {
  // Fetch notifications list
  const {
    data: listData,
    isLoading: isLoadingList,
    isFetching: isFetchingList,
    isError: isListError,
    error: listError,
    refetch: refetchList,
  } = useGetMyNotificationsQuery({
    category,
    page: 1,
    limit,
  });

  // Fetch unread count
  const {
    data: countData,
    isLoading: isLoadingCount,
    refetch: refetchCount,
  } = useGetUnreadNotificationsCountQuery();

  // Mutations
  const [markAsRead, { isLoading: isMarkingRead }] =
    useMarkNotificationAsReadMutation();
  const [markAllAsRead, { isLoading: isMarkingAllRead }] =
    useMarkAllNotificationsAsReadMutation();

  // Extract notifications (backend returns array directly under `data`)
  const notifications = listData?.data || [];

  // Extract unread count
  const unreadCount = countData?.data?.total || 0;
  const unreadCountsByCategory = {
    sos: countData?.data?.sos || 0,
    traffic: countData?.data?.traffic || 0,
    weather: countData?.data?.weather || 0,
    guideline: countData?.data?.guideline || 0,
    system: countData?.data?.system || 0,
  };

  // Mark a single notification as read
  const handleMarkAsRead = useCallback(
    async (notificationId) => {
      try {
        await markAsRead(notificationId).unwrap();
        toast.success("Notification marked as read");
      } catch (err) {
        toast.error(err?.data?.message || "Failed to mark as read");
      }
    },
    [markAsRead],
  );

  // Mark all notifications as read (optionally by category)
  const handleMarkAllAsRead = useCallback(
    async (cat = category) => {
      try {
        await markAllAsRead({ category: cat }).unwrap();
        toast.success("All notifications marked as read");
      } catch (err) {
        toast.error(err?.data?.message || "Failed to mark all as read");
      }
    },
    [markAllAsRead, category],
  );

  return {
    // Data
    notifications,
    unreadCount,
    unreadCountsByCategory,

    // Loading states
    isLoading: isLoadingList || isLoadingCount,
    isFetching: isFetchingList,
    isError: isListError,
    error: listError,

    // Actions
    markAsRead: handleMarkAsRead,
    markAllAsRead: handleMarkAllAsRead,
    isMarkingRead,
    isMarkingAllRead,

    // Refetch
    refetch: () => {
      refetchList();
      refetchCount();
    },
  };
}
