import { createEntityAdapter } from "@reduxjs/toolkit";
import { rootApi } from "./rootApi";

const postsAdapter = createEntityAdapter({
  selectId: (post) => post._id,
  sortComparer: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
});

const initialState = postsAdapter.getInitialState(); // {id = [], entities = []}

const postApi = rootApi.injectEndpoints({
  endpoints: (builder) => {
    return {
      createPost: builder.mutation({
        query: (formData) => ({
          url: "/posts",
          method: "POST",
          body: formData,
        }),
        onQueryStarted: async (
          args,
          { dispatch, queryFulfilled, getState },
        ) => {
          const store = getState();
          const tempID = crypto.randomUUID();
          const newPost = {
            _id: tempID,
            likes: [],
            comments: [],
            content: args.get("content"),
            author: {
              notifications: [],
              _id: store.auth.userInfo._id,
              fullName: store.auth.userInfo.fullName,
              image:
                "https://utfs.io/f/SOp9eVsW3dP7sZyM0ExaTU8H2V7Nq9unFAwhcQXdPCEz4ZBK",
              imagePublicId: "SOp9eVsW3dP7sZyM0ExaTU8H2V7Nq9unFAwhcQXdPCEz4ZBK",
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            __v: 0,
          };

          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            store,
            "getPostsByAuthorByID",
          );
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByAuthorByID",
              { userId: arg.userId },
            ]),
            ["getPost", "allPosts"],
          ];
          const patchResults = [];
          cachingPairs.forEach(([endpoint, key]) => {
            const patchResult = dispatch(
              rootApi.util.updateQueryData(endpoint, key, (draft) => {
                // draft.unshift(newPost);
                postsAdapter.addOne(draft, newPost);
              }),
            );
            patchResults.push(patchResult);
          });

          try {
            const { data } = await queryFulfilled;
            cachingPairs.forEach(([endpoint, key]) => {
              dispatch(
                rootApi.util.updateQueryData(endpoint, key, (draft) => {
                  postsAdapter.removeOne(draft, tempID);
                  postsAdapter.addOne(draft, data);
                }),
              );
            });
          } catch (err) {
            console.lg(err);
            patchResults.forEach((patchResult) => patchResult.undo());
          }
        },
        // invalidatesTags: ["Post"],
      }),
      getPost: builder.query({
        query: ({ limit, offset } = {}) => {
          return {
            url: "/posts",
            params: { limit, offset },
          };
        },
        keepUnusedDataFor: 0,
        transformResponse: (response) => {
          return postsAdapter.upsertMany(initialState, response);
        },
        merge: (currentCache, newItems) => {
          return postsAdapter.upsertMany(currentCache, newItems.entities);
        },
        serializeQueryArgs: () => "allPosts",
        providesTags: ["Post"],
      }),
      getPostsByAuthorByID: builder.query({
        query: ({ limit, offset, userId } = {}) => {
          return {
            url: `/posts/author/${userId}`,
            params: { limit, offset },
          };
        },
        keepUnusedDataFor: 0,
        transformResponse: (response) => {
          const postNormalized = postsAdapter.upsertMany(
            initialState,
            response.posts,
          );
          return {
            ...postNormalized,
            meta: {
              total: response.total,
              limit: response.limit,
              offset: response.offset,
            },
          };
        },
        serializeQueryArgs: ({ queryArgs }) => ({
          userId: queryArgs.userId,
        }),
        merge: (currentCache, newItems) => {
          return postsAdapter.upsertMany(currentCache, newItems.entities);
        },
        providesTags: (result) =>
          result?.posts
            ? [
                ...result.posts.map(({ _id }) => ({
                  type: "GET_POSTS_BY_AUTHOR_ID",
                  id: _id,
                })),
                { type: "GET_POSTS_BY_AUTHOR_ID", id: "LIST" },
              ]
            : [{ type: "GET_POSTS_BY_AUTHOR_ID", id: "LIST" }],
      }),
      likePost: builder.mutation({
        query: (postId) => ({
          url: `/posts/${postId}/like`,
          method: "POST",
        }),
        onQueryStarted: async (
          args,
          { dispatch, queryFulfilled, getState },
        ) => {
          const store = getState();
          const tempID = crypto.randomUUID();
          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            store,
            "getPostsByAuthorByID",
          );
          const patchResults = [];
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByAuthorByID",
              { userId: arg.userId },
            ]),
            ["getPost", "allPosts"],
          ];
          cachingPairs.forEach(([endpoint, key]) => {
            const patchResult = dispatch(
              rootApi.util.updateQueryData(endpoint, key, (draft) => {
                const currentPost = draft.entities[args];
                if (currentPost) {
                  currentPost.likes.push({
                    author: {
                      _id: store.auth.userInfo._id,
                      fullName: store.auth.userInfo.fullName,
                    },
                    _id: tempID,
                  });
                }
              }),
            );
            patchResults.push(patchResult);
          });

          try {
            const { data } = await queryFulfilled;

            cachingPairs.forEach(([endpoint, key]) => {
              dispatch(
                rootApi.util.updateQueryData(endpoint, key, (draft) => {
                  const currentPost = draft.entities[args];
                  if (currentPost) {
                    currentPost.likes = currentPost.likes.map((like) => {
                      if (like._id === tempID) {
                        return {
                          author: {
                            _id: store.auth.userInfo._id,
                            fullName: store.auth.userInfo.fullName,
                          },
                          _id: data._id,
                          createdAt: data.createdAt,
                          updatedAt: data.updatedAt,
                        };
                      }
                      return like;
                    });
                  }
                }),
              );
            });
          } catch (err) {
            console.log(err);
            patchResults.forEach((patchResult) => patchResult.undo());
          }
        },
      }),
      unlikePost: builder.mutation({
        query: (postId) => ({
          url: `/posts/${postId}/like`,
          method: "DELETE",
        }),

        onQueryStarted: async (
          postId,
          { dispatch, queryFulfilled, getState },
        ) => {
          const store = getState();
          const myUserId = store.auth.userInfo._id;

          const patchResult = dispatch(
            rootApi.util.updateQueryData("getPost", "allPosts", (draft) => {
              const currentPost = draft.entities[postId];
              if (!currentPost) return;
              currentPost.likes = (currentPost.likes || []).filter((like) => {
                const authorId =
                  like?.author === "string" ? like.author : like?.author?._id;

                return authorId !== myUserId;
              });
            }),
          );

          try {
            await queryFulfilled;
          } catch (err) {
            console.lg(err);
            patchResult.undo();
          }
        },
      }),
      createComment: builder.mutation({
        query: ({ postId, comment }) => ({
          url: `/posts/${postId}/comments`,
          method: "POST",
          body: { comment },
        }),
        onQueryStarted: async (
          params,
          { dispatch, getState, queryFulfilled },
        ) => {
          const tempID = crypto.randomUUID();
          const store = getState();

          const optimisticComment = {
            _id: tempID,
            comment: params.comment,
            author: {
              _id: store.auth.userInfo._id,
              fullName: store.auth.userInfo.fullName,
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            store,
            "getPostsByAuthorByID",
          );
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByAuthorByID",
              { userId: arg.userId },
            ]),
            ["getPost", "allPosts"],
          ];
          const patchResults = [];
          cachingPairs.forEach(([endpoint, key]) => {
            const pathResult = dispatch(
              rootApi.util.updateQueryData(endpoint, key, (draft) => {
                const currentPost = draft.entities[params.postId];
                if (currentPost) {
                  currentPost.comments.push(optimisticComment);
                }
              }),
            );

            patchResults.push(pathResult);
          });

          try {
            const { data } = await queryFulfilled;
            cachingPairs.forEach(([endpoint, key]) => {
              dispatch(
                rootApi.util.updateQueryData(endpoint, key, (draft) => {
                  const currentPost = draft.entities[params.postId];
                  if (currentPost) {
                    const commentIndex = currentPost.comments.findIndex(
                      (cmt) => cmt._id === tempID,
                    );
                    if (commentIndex !== -1) {
                      currentPost.comments[commentIndex] = data;
                    }
                  }
                }),
              );
            });
          } catch (err) {
            console.log(err);
            patchResults.forEach((patchResult) => patchResult.undo());
          }
        },
      }),
    };
  },
});

export const {
  useCreatePostMutation,
  useGetPostQuery,
  useLikePostMutation,
  useUnlikePostMutation,
  useCreateCommentMutation,
  useGetPostsByAuthorByIDQuery,
} = postApi;
