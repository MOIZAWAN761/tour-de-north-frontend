//


// src/store/api/profileApi.js
//
// RTK Query endpoints for profile management.
// Injected into baseApi — shares cache, auth, error handling.
//
// ⚠️  IMPORTANT: Add "Profile" to tagTypes in baseApi.js:
//
//   tagTypes: [
//     ...existing tags...
//     "Profile",
//   ],
//
// User endpoints:
//   getProfile        GET    /api/profile/me
//   updateProfile     PATCH  /api/profile/me
//   uploadImage       POST   /api/profile/me/image
//   deleteImage       DELETE /api/profile/me/image
//
// Admin endpoints:
//   getUsers          GET    /api/police/profiles
//   getUserById       GET    /api/police/profiles/:userId
//   updateUserByAdmin PATCH  /api/police/profiles/:userId
//   getUserAudit      GET    /api/police/profiles/:userId/audit-history

import { baseApi } from "@/store/api/baseApi";

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    /* ============================================
       USER ENDPOINTS
    ============================================ */

    // GET /api/profile/me
    getProfile: builder.query({
      query: () => "/profile/me",
      providesTags: ["Profile"],
    }),

    // PATCH /api/profile/me
    // Body shape expected by backend (all optional, flat — NOT nested address):
    //   name, dob, gender, nationality,
    //   addressLine, city, province, country, postalCode,
    //   emergencyContact: { name, relationship, phone, email, address }
    updateProfile: builder.mutation({
      query: (body) => ({
        url: "/profile/me",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Profile"],

      // Optimistic update — deep-merge so nested address/emergencyContact
      // don't get stomped by Object.assign
      async onQueryStarted(body, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          profileApi.util.updateQueryData("getProfile", undefined, (draft) => {
            if (!draft?.data) return;

            const d = draft.data;

            // Flat scalar fields
            if (body.name        !== undefined) d.name        = body.name;
            if (body.dob         !== undefined) d.dob         = body.dob;
            if (body.gender      !== undefined) d.gender      = body.gender;
            if (body.nationality !== undefined) d.nationality = body.nationality;

            // Address — the API receives flat keys (addressLine, city…)
            // but the formatted response has { address: { line, city… } }
            // so mirror that mapping optimistically
            if (body.addressLine !== undefined) {
              d.address = { ...(d.address || {}), line:       body.addressLine };
            }
            if (body.city       !== undefined) {
              d.address = { ...(d.address || {}), city:       body.city       };
            }
            if (body.province   !== undefined) {
              d.address = { ...(d.address || {}), province:   body.province   };
            }
            if (body.country    !== undefined) {
              d.address = { ...(d.address || {}), country:    body.country    };
            }
            if (body.postalCode !== undefined) {
              d.address = { ...(d.address || {}), postalCode: body.postalCode };
            }

            // Emergency contact — deep merge, not replace
            if (body.emergencyContact !== undefined) {
              d.emergencyContact = {
                ...(d.emergencyContact || {}),
                ...body.emergencyContact,
              };
            }
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),

    // POST /api/profile/me/image  (multipart/form-data, field name: "image")
    uploadProfileImage: builder.mutation({
      query: (formData) => ({
        url: "/profile/me/image",
        method: "POST",
        body: formData,
        // Do NOT set Content-Type — browser sets it automatically with
        // the correct multipart boundary when body is FormData
      }),
      invalidatesTags: ["Profile"],
    }),

    // DELETE /api/profile/me/image
    deleteProfileImage: builder.mutation({
      query: () => ({
        url: "/profile/me/image",
        method: "DELETE",
      }),
      invalidatesTags: ["Profile"],
    }),

    /* ============================================
       ADMIN ENDPOINTS
    ============================================ */

    // GET /api/police/profiles?search=&sortBy=&order=&page=&limit=&role=
    getUsers: builder.query({
      query: (params = {}) => {
        const {
          search  = "",
          sortBy  = "created_at",
          order   = "desc",
          page    = 1,
          limit   = 20,
          role,
        } = params;

        const q = new URLSearchParams({
          ...(search && { search }),
          sortBy,
          order,
          page:  String(page),
          limit: String(limit),
          ...(role && { role }),
        });

        return `/police/profiles?${q.toString()}`;
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Users", id })),
              { type: "Users", id: "LIST" },
            ]
          : [{ type: "Users", id: "LIST" }],
    }),

    // GET /api/police/profiles/:userId
    getUserById: builder.query({
      query: (userId) => `/police/profiles/${userId}`,
      providesTags: (_r, _e, userId) => [{ type: "Users", id: userId }],
    }),

    // PATCH /api/police/profiles/:userId
    updateUserByAdmin: builder.mutation({
      query: ({ userId, body }) => ({
        url: `/police/profiles/${userId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { userId }) => [
        { type: "Users", id: userId },
        { type: "Users", id: "LIST" },
        "Profile",
      ],
    }),

    // GET /api/police/profiles/:userId/audit-history?limit=
    getUserAudit: builder.query({
      query: ({ userId, limit = 50 }) =>
        `/police/profiles/${userId}/audit-history?limit=${limit}`,
      providesTags: (_r, _e, { userId }) => [{ type: "Audit", id: userId }],
    }),
  }),
  overrideExisting: false,
});

export const {
  // User hooks
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadProfileImageMutation,
  useDeleteProfileImageMutation,

  // Admin hooks
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserByAdminMutation,
  useGetUserAuditQuery,
} = profileApi;