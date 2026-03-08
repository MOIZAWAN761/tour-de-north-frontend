import { baseApi } from "./baseApi";

export const sosApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // USER ENDPOINTS

    createSosForSelf: builder.mutation({
      query: (body) => ({
        url: "/sos/self",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SOS"],
    }),

    createSosForOther: builder.mutation({
      query: (body) => ({
        url: "/sos/other",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SOS"],
    }),

    updateSosContext: builder.mutation({
      query: ({ sosId, ...body }) => ({
        url: `/sos/${sosId}/context`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { sosId }) => [
        { type: "SOS", id: sosId },
        "SOS",
      ],
    }),

    getMySosList: builder.query({
      query: ({ status, page = 1, limit = 20 }) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });
        if (status && status !== "all") params.append("status", status);

        return `/sos/?${params}`;
      },
      providesTags: [{ type: "SOS", id: "LIST" }],
    }),

    getSosById: builder.query({
      query: (sosId) => `/sos/${sosId}`,
      providesTags: (result, error, sosId) => [{ type: "SOS", id: sosId }],
    }),

    // ADMIN ENDPOINTS

    getAdminSosList: builder.query({
      query: ({ status, priority, acknowledgedBy, page = 1, limit = 20 }) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });
        if (status && status !== "all") params.append("status", status);
        if (priority) params.append("priority", priority);
        if (acknowledgedBy) params.append("acknowledgedBy", acknowledgedBy);

        return `/police/sos?${params}`;
      },
      providesTags: [{ type: "SOS", id: "ADMIN_LIST" }],
    }),

    // acknowledgeSos: builder.mutation({
    //   query: (sosId) => ({
    //     url: `/police/sos/${sosId}/acknowledge`,
    //     method: "PATCH",
    //   }),
    //   invalidatesTags: (result, error, sosId) => [
    //     "AdminSOS",
    //     { type: "SOS", id: sosId },
    //   ],
    // }),
    acknowledgeSos: builder.mutation({
      query: (sosId) => ({
        url: `/police/sos/${sosId}/acknowledge`,
        method: "POST", // Changed from PATCH to POST
      }),
      invalidatesTags: (result, error, sosId) => [
        "AdminSOS",
        { type: "SOS", id: sosId },
      ],
    }),

    updateSosStatus: builder.mutation({
      query: ({ sosId, status }) => ({
        url: `/police/sos/${sosId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, error, { sosId }) => [
        "AdminSOS",
        { type: "SOS", id: sosId },
      ],
    }),

    resolveSos: builder.mutation({
      query: ({ sosId, resolutionType, notes }) => ({
        url: `/police/sos/${sosId}/resolve`,
        method: "PATCH",
        body: { resolutionType, resolutionNotes: notes },
      }),
      invalidatesTags: (result, error, { sosId }) => [
        "AdminSOS",
        { type: "SOS", id: sosId },
      ],
    }),
  }),
});

export const {
  useCreateSosForSelfMutation,
  useCreateSosForOtherMutation,
  useUpdateSosContextMutation,
  useGetMySosListQuery,
  useGetSosByIdQuery,
  useGetAdminSosListQuery,
  useAcknowledgeSosMutation,
  useUpdateSosStatusMutation,
  useResolveSosMutation,
} = sosApi;
