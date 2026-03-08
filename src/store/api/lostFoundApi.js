// src/store/api/lostFoundApi.js
import { baseApi } from "./baseApi";

const PUBLIC = "/public/lost-and-found";
const POLICE = "/police/lost-and-found";

export const lostFoundApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ======================================================
       USER — LOST REPORTS
    ====================================================== */

    // GET /public/lost-and-found/lost
    getLostReports: builder.query({
      query: (params = {}) => ({
        url: `${PUBLIC}/lost`,
        params,
      }),
      providesTags: ["LostReports"],
    }),

    // GET /public/lost-and-found/lost/:reportId
    getLostReportById: builder.query({
      query: (reportId) => `${PUBLIC}/lost/${reportId}`,
      providesTags: (_r, _e, id) => [{ type: "LostReports", id }],
    }),

    // POST /public/lost-and-found/lost
    createLostReport: builder.mutation({
      query: (formData) => ({
        url: `${PUBLIC}/lost`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["LostReports"],
    }),

    // PATCH /public/lost-and-found/lost/:reportId/status
    updateLostReportStatus: builder.mutation({
      query: ({ reportId, status }) => ({
        url: `${PUBLIC}/lost/${reportId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_r, _e, { reportId }) => [
        "LostReports",
        { type: "LostReports", id: reportId },
      ],
    }),

    // DELETE /public/lost-and-found/lost/:reportId
    deleteLostReport: builder.mutation({
      query: (reportId) => ({
        url: `${PUBLIC}/lost/${reportId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["LostReports"],
    }),

    // POST /public/lost-and-found/lost/:reportId/claim
    claimLostItem: builder.mutation({
      query: ({ reportId, notes }) => ({
        url: `${PUBLIC}/lost/${reportId}/claim`,
        method: "POST",
        body: { notes },
      }),
      invalidatesTags: (_r, _e, { reportId }) => [
        { type: "LostReports", id: reportId },
      ],
    }),

    // GET /public/lost-and-found/lost/:reportId/claims
    getLostItemClaims: builder.query({
      query: (reportId) => `${PUBLIC}/lost/${reportId}/claims`,
      providesTags: (_r, _e, id) => [{ type: "LostClaims", id }],
    }),

    /* ======================================================
       USER — FOUND REPORTS
    ====================================================== */

    // GET /public/lost-and-found/found
    getFoundReports: builder.query({
      query: (params = {}) => ({
        url: `${PUBLIC}/found`,
        params,
      }),
      providesTags: ["FoundReports"],
    }),

    // GET /public/lost-and-found/found/:reportId
    getFoundReportById: builder.query({
      query: (reportId) => `${PUBLIC}/found/${reportId}`,
      providesTags: (_r, _e, id) => [{ type: "FoundReports", id }],
    }),

    // POST /public/lost-and-found/found
    createFoundReport: builder.mutation({
      query: (formData) => ({
        url: `${PUBLIC}/found`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["FoundReports"],
    }),

    // PATCH /public/lost-and-found/found/:reportId/status
    updateFoundReportStatus: builder.mutation({
      query: ({ reportId, status }) => ({
        url: `${PUBLIC}/found/${reportId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_r, _e, { reportId }) => [
        "FoundReports",
        { type: "FoundReports", id: reportId },
      ],
    }),

    // DELETE /public/lost-and-found/found/:reportId
    deleteFoundReport: builder.mutation({
      query: (reportId) => ({
        url: `${PUBLIC}/found/${reportId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FoundReports"],
    }),

    // POST /public/lost-and-found/found/:reportId/claim
    claimFoundItem: builder.mutation({
      query: ({ reportId, notes }) => ({
        url: `${PUBLIC}/found/${reportId}/claim`,
        method: "POST",
        body: { notes },
      }),
      invalidatesTags: (_r, _e, { reportId }) => [
        { type: "FoundReports", id: reportId },
      ],
    }),

    // GET /public/lost-and-found/found/:reportId/claims
    getFoundItemClaims: builder.query({
      query: (reportId) => `${PUBLIC}/found/${reportId}/claims`,
      providesTags: (_r, _e, id) => [{ type: "FoundClaims", id }],
    }),

    /* ======================================================
       USER — RESOLVED CASES
    ====================================================== */

    // GET /public/lost-and-found/resolved
    getResolvedCases: builder.query({
      query: (params = {}) => ({
        url: `${PUBLIC}/resolved`,
        params,
      }),
      providesTags: ["ResolvedCases"],
    }),

    // GET /public/lost-and-found/resolved/:caseId
    getResolvedCaseById: builder.query({
      query: (caseId) => `${PUBLIC}/resolved/${caseId}`,
      providesTags: (_r, _e, id) => [{ type: "ResolvedCases", id }],
    }),

    /* ======================================================
       ADMIN — LOST REPORTS
    ====================================================== */

    // GET /police/lost-and-found/lost
    adminGetLostReports: builder.query({
      query: (params = {}) => ({
        url: `${POLICE}/lost`,
        params,
      }),
      providesTags: ["AdminLostReports"],
    }),

    // GET /police/lost-and-found/lost/:reportId
    adminGetLostReportById: builder.query({
      query: (reportId) => `${POLICE}/lost/${reportId}`,
      providesTags: (_r, _e, id) => [{ type: "AdminLostReports", id }],
    }),

    // GET /police/lost-and-found/lost/:reportId/claims
    adminGetLostItemClaims: builder.query({
      query: (reportId) => `${POLICE}/lost/${reportId}/claims`,
      providesTags: (_r, _e, id) => [{ type: "AdminLostClaims", id }],
    }),

    // GET /police/lost-and-found/lost/:reportId/matches
    findMatchesForLost: builder.query({
      query: (reportId) => `${POLICE}/lost/${reportId}/matches`,
    }),

    // PATCH /police/lost-and-found/lost/:reportId/status
    adminUpdateLostStatus: builder.mutation({
      query: ({ reportId, status }) => ({
        url: `${POLICE}/lost/${reportId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_r, _e, { reportId }) => [
        "AdminLostReports",
        { type: "AdminLostReports", id: reportId },
      ],
    }),

    // DELETE /police/lost-and-found/lost/:reportId
    adminDeleteLostReport: builder.mutation({
      query: (reportId) => ({
        url: `${POLICE}/lost/${reportId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AdminLostReports"],
    }),

    /* ======================================================
       ADMIN — FOUND REPORTS
    ====================================================== */

    // GET /police/lost-and-found/found
    adminGetFoundReports: builder.query({
      query: (params = {}) => ({
        url: `${POLICE}/found`,
        params,
      }),
      providesTags: ["AdminFoundReports"],
    }),

    // GET /police/lost-and-found/found/:reportId
    adminGetFoundReportById: builder.query({
      query: (reportId) => `${POLICE}/found/${reportId}`,
      providesTags: (_r, _e, id) => [{ type: "AdminFoundReports", id }],
    }),

    // GET /police/lost-and-found/found/:reportId/claims
    adminGetFoundItemClaims: builder.query({
      query: (reportId) => `${POLICE}/found/${reportId}/claims`,
      providesTags: (_r, _e, id) => [{ type: "AdminFoundClaims", id }],
    }),

    // GET /police/lost-and-found/found/:reportId/matches
    findMatchesForFound: builder.query({
      query: (reportId) => `${POLICE}/found/${reportId}/matches`,
    }),

    // PATCH /police/lost-and-found/found/:reportId/status
    adminUpdateFoundStatus: builder.mutation({
      query: ({ reportId, status }) => ({
        url: `${POLICE}/found/${reportId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_r, _e, { reportId }) => [
        "AdminFoundReports",
        { type: "AdminFoundReports", id: reportId },
      ],
    }),

    // DELETE /police/lost-and-found/found/:reportId
    adminDeleteFoundReport: builder.mutation({
      query: (reportId) => ({
        url: `${POLICE}/found/${reportId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AdminFoundReports"],
    }),

    /* ======================================================
       ADMIN — RESOLVED CASES
    ====================================================== */

    // POST /police/lost-and-found/resolved
    createResolvedCase: builder.mutation({
      query: (body) => ({
        url: `${POLICE}/resolved`,
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "AdminLostReports",
        "AdminFoundReports",
        "ResolvedCases",
        "AdminResolvedCases",
      ],
    }),

    // GET /police/lost-and-found/resolved
    adminGetResolvedCases: builder.query({
      query: (params = {}) => ({
        url: `${POLICE}/resolved`,
        params,
      }),
      providesTags: ["AdminResolvedCases"],
    }),

    // GET /police/lost-and-found/resolved/:caseId
    adminGetResolvedCaseById: builder.query({
      query: (caseId) => `${POLICE}/resolved/${caseId}`,
      providesTags: (_r, _e, id) => [{ type: "AdminResolvedCases", id }],
    }),

    /* ======================================================
       ADMIN — USER PROFILE
    ====================================================== */

    // GET /police/lost-and-found/user/:userId/profile
    getUserProfile: builder.query({
      query: (userId) => `${POLICE}/user/${userId}/profile`,
    }),

    /* ======================================================
       ADMIN — STATISTICS
    ====================================================== */

    // GET /police/lost-and-found/statistics
    getLostFoundStatistics: builder.query({
      query: (params = {}) => ({
        url: `${POLICE}/statistics`,
        params,
      }),
    }),
  }),
});

export const {
  // User lost
  useGetLostReportsQuery,
  useGetLostReportByIdQuery,
  useCreateLostReportMutation,
  useUpdateLostReportStatusMutation,
  useDeleteLostReportMutation,
  useClaimLostItemMutation,
  useGetLostItemClaimsQuery,
  // User found
  useGetFoundReportsQuery,
  useGetFoundReportByIdQuery,
  useCreateFoundReportMutation,
  useUpdateFoundReportStatusMutation,
  useDeleteFoundReportMutation,
  useClaimFoundItemMutation,
  useGetFoundItemClaimsQuery,
  // User resolved
  useGetResolvedCasesQuery,
  useGetResolvedCaseByIdQuery,
  // Admin lost
  useAdminGetLostReportsQuery,
  useAdminGetLostReportByIdQuery,
  useAdminGetLostItemClaimsQuery,
  useFindMatchesForLostQuery,
  useAdminUpdateLostStatusMutation,
  useAdminDeleteLostReportMutation,
  // Admin found
  useAdminGetFoundReportsQuery,
  useAdminGetFoundReportByIdQuery,
  useAdminGetFoundItemClaimsQuery,
  useFindMatchesForFoundQuery,
  useAdminUpdateFoundStatusMutation,
  useAdminDeleteFoundReportMutation,
  // Admin resolved
  useCreateResolvedCaseMutation,
  useAdminGetResolvedCasesQuery,
  useAdminGetResolvedCaseByIdQuery,
  // Admin user/stats
  useGetUserProfileQuery,
  useGetLostFoundStatisticsQuery,
} = lostFoundApi;
