import { login, logout } from "@/redux/slice/authSlice";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.accessToken;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  const status = result?.error?.status;
  const message = result?.error?.data?.message;

  if (status === 401) {
    if (message === "Token has expired") {
      const refreshToken = api.getState().auth?.refreshToken;

      if (!refreshToken) {
        api.dispatch(logout());
        window.location.href = "/login";
        return result;
      }

      const refreshResult = await baseQuery(
        {
          url: "/refresh-token",
          method: "POST",
          body: { refreshToken },
        },
        api,
        extraOptions,
      );

      const newAccessToken = refreshResult?.data?.accessToken;

      if (newAccessToken) {
        api.dispatch(
          login({
            accessToken: newAccessToken,
            refreshToken,
          }),
        );

        result = await baseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
        window.location.href = "/login";
      }
    } else {
      window.location.href = "/login";
    }
  }
  return result;
};

export const rootApi = createApi({
  reducerPath: "rootApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Post",
    "USERS",
    "PENDING_FRIEND_REQUEST",
    "CONVERSATIONS",
    "MESSAGES",
    "GET_ALL_GROUPS",
    "GET_MY_GROUPS",
    "GET_GROUP_DETAIL",
  ],
  // keepUnusedDataFor: 20,
  // refetchOnMountOrArgChange: 10,
  // refetchOnFocus: true,
  // refetchOnReconnect: true,
  endpoints: (builder) => ({
    register: builder.mutation({
      query: ({ fullName, email, password }) => ({
        url: "/signup",
        method: "POST",
        body: { fullName, email, password },
      }),
    }),
    login: builder.mutation({
      query: ({ email, password }) => ({
        url: "/login",
        method: "POST",
        body: { email, password },
      }),
    }),
    verifyOTP: builder.mutation({
      query: ({ email, otp }) => ({
        url: "/verify-otp",
        method: "POST",
        body: { email, otp },
      }),
    }),
    refreshToken: builder.mutation({
      query: (refreshToken) => {
        return {
          url: "/refresh-token",
          body: { refreshToken },
          method: "Post,",
        };
      },
    }),
    getAuthUser: builder.query({
      query: () => ({ url: "/auth-user" }),
      providesTags: [{ type: "GET_AUTH_USER" }],
    }),
    searchUsers: builder.query({
      query: ({ limit, offset, searchQuery } = {}) => {
        const q = (searchQuery ?? "").trim();
        const encodedQuery = encodeURIComponent(q);
        return {
          url: `/search/users/${encodedQuery}`,
          params: { limit, offset },
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.users.map(({ _id }) => ({ type: "USERS", id: _id })),
              { type: "USERS", id: "LIST" },
            ]
          : [{ type: "USERS", id: "LIST" }],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useVerifyOTPMutation,
  useGetAuthUserQuery,
  useSearchUsersQuery,
  useRefreshTokenMutation,
} = rootApi;
