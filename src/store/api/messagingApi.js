// src/store/api/messagingApi.js

import { baseApi } from "./baseApi";

export const messagingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ============================================
    // CONVERSATIONS LIST (WhatsApp-like)
    // ============================================
    getConversations: builder.query({
      query: ({ page = 1, limit = 50 }) => ({
        url: `/messages?page=${page}&limit=${limit}`,
      }),
      providesTags: ["Conversations"],
    }),

    // ============================================
    // GET UNREAD MESSAGES COUNT
    // ============================================
    getUnreadMessagesCount: builder.query({
      query: () => "/messages/unread-count",
      providesTags: ["MessagesCount"],
    }),

    // ============================================
    // GET CONVERSATION MESSAGES (for a specific SOS)
    // ============================================
    getConversation: builder.query({
      query: ({ sosId, page = 1, limit = 100 }) => ({
        url: `/messages/${sosId}?page=${page}&limit=${limit}`,
      }),
      providesTags: (result, error, { sosId }) => [
        { type: "Messages", id: sosId },
      ],
    }),

    // ============================================
    // SEND MESSAGE
    // ============================================
    sendMessage: builder.mutation({
      query: ({ sosId, message }) => ({
        url: `/messages/${sosId}`,
        method: "POST",
        body: { message },
      }),
      invalidatesTags: (result, error, { sosId }) => [
        { type: "Messages", id: sosId },
        "Conversations",
        "MessagesCount",
      ],
    }),

    // ============================================
    // MARK CONVERSATION AS READ
    // ============================================
    markConversationAsRead: builder.mutation({
      query: (sosId) => ({
        url: `/messages/${sosId}/read`,
        method: "PATCH",
      }),
      invalidatesTags: (result, error, sosId) => [
        { type: "Messages", id: sosId },
        "Conversations",
        "MessagesCount",
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetConversationsQuery,
  useGetUnreadMessagesCountQuery,
  useGetConversationQuery,
  useSendMessageMutation,
  useMarkConversationAsReadMutation,
} = messagingApi;
