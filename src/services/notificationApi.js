import { rootApi } from "./rootApi";

const notificationApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
      query: () => "/notifications",
      providesTags: (result) => {
        return [
          ...(result?.notifications || []).map((item) => ({
            type: "GET_NOTIFICATIONS",
            id: item._id,
          })),
          { type: "GET_NOTIFICATIONS", id: "LIST" },
        ];
      },
    }),

    createNotification: builder.mutation({
      query: ({ userId, postId, notificationType, notificationTypeId }) => ({
        url: "/notifications/create",
        method: "POST",
        body: {
          userId,
          postId,
          notificationType,
          notificationTypeId,
        },
      }),
      invalidatesTags: [{ type: "GET_NOTIFICATIONS", id: "LIST" }],
    }),
  }),
});

export const { useGetNotificationsQuery, useCreateNotificationMutation } =
  notificationApi;
