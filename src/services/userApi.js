import { rootApi } from "./rootApi";

const userApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getUserInfoById: builder.query({
      query: (id) => `/users/${id}`,
      providesTags: (result) => [
        { type: "GET_USER_INFO_BY_ID", id: result?._id },
      ],
    }),
    uploadPhoto: builder.mutation({
      query: ({ formData }) => ({
        url: "/users/upload-photo",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [
        { type: "GET_AUTH_USER" },
        { type: "GET_USER_INFO_BY_ID" },
      ],
    }),
    resetPhoto: builder.mutation({
      query: (isCover) => ({
        url: "/users/reset-photo",
        method: "DELETE",
        body: { isCover },
      }),
      invalidatesTags: [
        { type: "GET_AUTH_USER" },
        { type: "GET_USER_INFO_BY_ID" },
      ],
    }),
    updateUserProfile: builder.mutation({
      query: (payload) => ({
        url: "/users/update-profile",
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: [{ type: "GET_AUTH_USER" }],
    }),
  }),
});

export const {
  useGetUserInfoByIdQuery,
  useUpdateUserProfileMutation,
  useUploadPhotoMutation,
  useResetPhotoMutation,
} = userApi;
