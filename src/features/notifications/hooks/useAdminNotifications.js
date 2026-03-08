// src/features/notifications/hooks/useAdminNotifications.js

import { useCallback } from "react";
import { toast } from "sonner";
import {
  useCreateBroadcastNotificationMutation,
  useGetAllNotificationsQuery,
  useUpdateNotificationMutation,
  useDeleteNotificationMutation,
} from "@/store/api/notificationApi";

/**
 * Hook for admin to manage broadcast notifications.
 * @param {Object} filters - Optional filters (category, type, createdBy, sortBy, order, page, limit)
 * @returns {Object} Notifications data and CRUD methods.
 */
export function useAdminNotifications(filters = {}) {
  const {
    category,
    type,
    createdBy,
    sortBy = "created_at",
    order = "desc",
    page = 1,
    limit = 20,
  } = filters;

  // Fetch all notifications (admin)
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAllNotificationsQuery({
      category,
      type,
      createdBy,
      sortBy,
      order,
      page,
      limit,
    });

  // Mutations
  const [createBroadcast, { isLoading: isCreating }] =
    useCreateBroadcastNotificationMutation();
  const [updateNotification, { isLoading: isUpdating }] =
    useUpdateNotificationMutation();
  const [deleteNotification, { isLoading: isDeleting }] =
    useDeleteNotificationMutation();

  // Backend returns array under `data` (list) and pagination under `pagination`
  const notifications = data?.data || [];
  const pagination = data?.pagination || {
    total: 0,
    page,
    limit,
    totalPages: 1,
  };

  // Create broadcast
  const handleCreateBroadcast = useCallback(
    async (notificationData) => {
      try {
        const result = await createBroadcast(notificationData).unwrap();
        toast.success("Broadcast sent successfully");
        return result;
      } catch (err) {
        toast.error(err?.data?.message || "Failed to send broadcast");
        throw err;
      }
    },
    [createBroadcast],
  );

  // Update notification
  const handleUpdate = useCallback(
    async (notificationId, data) => {
      try {
        const result = await updateNotification({
          notificationId,
          ...data,
        }).unwrap();
        toast.success("Notification updated");
        return result;
      } catch (err) {
        toast.error(err?.data?.message || "Failed to update");
        throw err;
      }
    },
    [updateNotification],
  );

  // Delete notification
  const handleDelete = useCallback(
    async (notificationId) => {
      try {
        await deleteNotification(notificationId).unwrap();
        toast.success("Notification deleted");
      } catch (err) {
        toast.error(err?.data?.message || "Failed to delete");
        throw err;
      }
    },
    [deleteNotification],
  );

  return {
    // Data
    notifications,
    pagination,

    // Loading states
    isLoading,
    isFetching,
    isError,
    error,
    isCreating,
    isUpdating,
    isDeleting,

    // Actions
    createBroadcast: handleCreateBroadcast,
    updateNotification: handleUpdate,
    deleteNotification: handleDelete,

    // Refetch
    refetch,
  };
}
