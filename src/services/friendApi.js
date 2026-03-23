import { rootApi } from "./rootApi";

const friendApi = rootApi.injectEndpoints({
  endpoints: (builder) => {
    return {
      sendFriendRequest: builder.mutation({
        query: (userID) => {
          return {
            url: "/friends/request",
            method: "POST",
            body: {
              friendId: userID,
            },
          };
        },
        invalidatesTags: (result, error, args) => [
          { type: "USERS", id: args },
          { type: "USERS", id: "LIST" },
          { type: "GET_USER_INFO_BY_ID", id: result?._id },
        ],
      }),
      getPendingFriendRequest: builder.query({
        query: () => "/friends/pending",
        providesTags: (result) =>
          result
            ? [
                ...result.map(({ _id }) => ({
                  type: "PENDING_FRIEND_REQUEST",
                  id: _id,
                })),
                { type: "PENDING_FRIEND_REQUEST", id: "LIST" },
              ]
            : [{ type: "PENDING_FRIEND_REQUEST", id: "LIST" }],
      }),

      acceptFriendRequest: builder.mutation({
        query: (userID) => {
          return {
            url: "/friends/accept",
            method: "POST",
            body: {
              friendId: userID,
            },
          };
        },
        invalidatesTags: (result, error, userId) => [
          { type: "USERS", id: userId }, // search page
          { type: "USERS", id: "LIST" },
          { type: "PENDING_FRIEND_REQUEST", id: userId }, // friend request
        ],
      }),
      cancelFriendRequest: builder.mutation({
        query: (userID) => {
          return {
            url: "/friends/cancel",
            method: "POST",
            body: {
              friendId: userID,
            },
          };
        },
        invalidatesTags: (result, error, userId) => [
          { type: "USERS", id: userId }, // search page
          { type: "USERS", id: "LIST" },
          { type: "PENDING_FRIEND_REQUEST", id: userId }, // friend request
        ],
      }),
      unfriendRequest: builder.mutation({
        query: (userID) => {
          return {
            url: "/friends/unfriend",
            method: "POST",
            body: {
              friendId: userID,
            },
          };
        },
        invalidatesTags: (result, error, userId) => [
          { type: "USERS", id: userId },
          { type: "USERS", id: "LIST" },
          { type: "GET_USER_INFO_BY_ID", id: userId },
        ],
      }),
      getFriends: builder.query({
        query: () => "/friends",
        providesTags: (result) =>
          result?.friends
            ? [
                ...result.friends.map(({ _id }) => ({
                  type: "GET_FRIENDS",
                  id: _id,
                })),
                { type: "GET_FRIENDS", id: "LIST" },
              ]
            : [{ type: "GET_FRIENDS", id: "LIST" }],
      }),
      getFriendsByUserId: builder.query({
        query: (userId) => `/users/${userId}/friends`,
        providesTags: (result) =>
          result?.friends
            ? [
                ...result.friends.map(({ _id }) => ({
                  type: "GET_FRIENDS_BY_USER_ID",
                  id: _id,
                })),
                { type: "GET_FRIENDS_BY_USER_ID", id: "LIST" },
              ]
            : [{ type: "GET_FRIENDS_BY_USER_ID", id: "LIST" }],
      }),
    };
  },
});

export const {
  useSendFriendRequestMutation,
  useGetPendingFriendRequestQuery,
  useAcceptFriendRequestMutation,
  useCancelFriendRequestMutation,
  useUnfriendRequestMutation,
  useGetFriendsQuery,
  useGetFriendsByUserIdQuery,
} = friendApi;
