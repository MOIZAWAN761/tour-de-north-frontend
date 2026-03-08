// src/store/api/notificationApi.js

import { baseApi } from "./baseApi";

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ============================================
    // USER ENDPOINTS
    // ============================================

    getMyNotifications: builder.query({
      query: ({ category, type, isRead, page = 1, limit = 20 }) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });
        if (category && category !== "all") params.append("category", category);
        if (type) params.append("type", type);
        if (isRead !== undefined) params.append("isRead", isRead.toString());
        return `/notifications?${params}`;
      },
      providesTags: ["Notifications"],
    }),

    getUnreadNotificationsCount: builder.query({
      query: () => "/notifications/unread-count",
      providesTags: ["NotificationsCount"],
    }),

    getNotificationById: builder.query({
      query: (notificationId) => `/notifications/${notificationId}`,
      providesTags: (result, error, id) => [{ type: "Notifications", id }],
    }),

    markNotificationAsRead: builder.mutation({
      query: (notificationId) => ({
        url: `/notifications/${notificationId}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications", "NotificationsCount"],
    }),

    markAllNotificationsAsRead: builder.mutation({
      query: (body = {}) => ({
        url: "/notifications/mark-all-read",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Notifications", "NotificationsCount"],
    }),

    saveDeviceToken: builder.mutation({
      query: (body) => ({
        url: "/notifications/device-token",
        method: "POST",
        body,
      }),
    }),

    deleteDeviceToken: builder.mutation({
      query: (body) => ({
        url: "/notifications/device-token",
        method: "DELETE",
        body,
      }),
    }),

    // ============================================
    // ADMIN ENDPOINTS
    // ============================================

    createBroadcastNotification: builder.mutation({
      query: (body) => ({
        url: "/police/notifications",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AdminNotifications"],
    }),

    getAllNotifications: builder.query({
      query: ({
        category,
        type,
        createdBy,
        sortBy = "created_at",
        order = "desc",
        page = 1,
        limit = 20,
      }) => {
        const params = new URLSearchParams({
          sortBy,
          order,
          page: page.toString(),
          limit: limit.toString(),
        });
        if (category && category !== "all") params.append("category", category);
        if (type) params.append("type", type);
        if (createdBy) params.append("createdBy", createdBy.toString());
        return `/police/notifications?${params}`;
      },
      providesTags: ["AdminNotifications"],
    }),

    updateNotification: builder.mutation({
      query: ({ notificationId, ...body }) => ({
        url: `/police/notifications/${notificationId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["AdminNotifications"],
    }),

    deleteNotification: builder.mutation({
      query: (notificationId) => ({
        url: `/police/notifications/${notificationId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AdminNotifications"],
    }),
  }),
});

export const {
  useGetMyNotificationsQuery,
  useGetUnreadNotificationsCountQuery,
  useGetNotificationByIdQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useSaveDeviceTokenMutation,
  useDeleteDeviceTokenMutation,
  useCreateBroadcastNotificationMutation,
  useGetAllNotificationsQuery,
  useUpdateNotificationMutation,
  useDeleteNotificationMutation,
} = notificationApi;
// // src/store/api/notificationsApi.js

// import { baseApi } from "./baseApi";

// export const notificationsApi = baseApi.injectEndpoints({
//   endpoints: (builder) => ({
//     // ============================================
//     // USER ENDPOINTS
//     // ============================================

//     getMyNotifications: builder.query({
//       query: ({ category, type, isRead, page = 1, limit = 20 }) => {
//         const params = new URLSearchParams({
//           page: page.toString(),
//           limit: limit.toString(),
//         });
//         if (category && category !== "all") params.append("category", category);
//         if (type) params.append("type", type);
//         if (isRead !== undefined) params.append("isRead", isRead.toString());
//         return `/notifications?${params}`;
//       },
//       providesTags: ["Notifications"],
//     }),

//     getUnreadNotificationsCount: builder.query({
//       query: () => "/notifications/unread-count",
//       providesTags: ["NotificationsCount"],
//     }),

//     getNotificationById: builder.query({
//       query: (notificationId) => `/notifications/${notificationId}`,
//       providesTags: (result, error, id) => [{ type: "Notifications", id }],
//     }),

//     markNotificationAsRead: builder.mutation({
//       query: (notificationId) => ({
//         url: `/notifications/${notificationId}/read`,
//         method: "PATCH",
//       }),
//       invalidatesTags: ["Notifications", "NotificationsCount"],
//     }),

//     markAllNotificationsAsRead: builder.mutation({
//       query: (body = {}) => ({
//         url: "/notifications/mark-all-read",
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: ["Notifications", "NotificationsCount"],
//     }),

//     saveDeviceToken: builder.mutation({
//       query: (body) => ({
//         url: "/notifications/device-token",
//         method: "POST",
//         body,
//       }),
//     }),

//     deleteDeviceToken: builder.mutation({
//       query: (body) => ({
//         url: "/notifications/device-token",
//         method: "DELETE",
//         body,
//       }),
//     }),

//     // ============================================
//     // ADMIN ENDPOINTS
//     // ============================================

//     createBroadcastNotification: builder.mutation({
//       query: (body) => ({
//         url: "/police/notifications",
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: ["AdminNotifications"],
//     }),

//     getAllNotifications: builder.query({
//       query: ({
//         category,
//         type,
//         createdBy,
//         sortBy = "created_at",
//         order = "desc",
//         page = 1,
//         limit = 20,
//       }) => {
//         const params = new URLSearchParams({
//           sortBy,
//           order,
//           page: page.toString(),
//           limit: limit.toString(),
//         });
//         if (category && category !== "all") params.append("category", category);
//         if (type) params.append("type", type);
//         if (createdBy) params.append("createdBy", createdBy.toString());
//         return `/police/notifications?${params}`;
//       },
//       providesTags: ["AdminNotifications"],
//     }),

//     updateNotification: builder.mutation({
//       query: ({ notificationId, ...body }) => ({
//         url: `/police/notifications/${notificationId}`,
//         method: "PATCH",
//         body,
//       }),
//       invalidatesTags: ["AdminNotifications"],
//     }),

//     deleteNotification: builder.mutation({
//       query: (notificationId) => ({
//         url: `/police/notifications/${notificationId}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: ["AdminNotifications"],
//     }),
//   }),
// });

// export const {
//   useGetMyNotificationsQuery,
//   useGetUnreadNotificationsCountQuery,
//   useGetNotificationByIdQuery,
//   useMarkNotificationAsReadMutation,
//   useMarkAllNotificationsAsReadMutation,
//   useSaveDeviceTokenMutation,
//   useDeleteDeviceTokenMutation,
//   useCreateBroadcastNotificationMutation,
//   useGetAllNotificationsQuery,
//   useUpdateNotificationMutation,
//   useDeleteNotificationMutation,
// } = notificationsApi;
