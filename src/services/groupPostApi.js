import { createEntityAdapter } from "@reduxjs/toolkit";
import { rootApi } from "./rootApi";

const postsAdapter = createEntityAdapter({
  selectId: (post) => post._id,
  sortComparer: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
});

const initialState = postsAdapter.getInitialState(); // {id = [], entities = []}

const groupPostApi = rootApi.injectEndpoints({
  endpoints: (builder) => {
    return {
      createGroupPost: builder.mutation({
        query: ({ formData, groupId }) => ({
          url: `/groups/${groupId}/posts`,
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
            content: args.formData.get("content"),
            author: {
              notifications: [],
              _id: store.auth.userInfo._id,
              fullName: store.auth.userInfo.fullName,
              image: store.auth.userInfo.image,
              imagePublicId: "SOp9eVsW3dP7sZyM0ExaTU8H2V7Nq9unFAwhcQXdPCEz4ZBK",
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            __v: 0,
          };

          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            store,
            "getPostsByGroupID",
          );
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByGroupID",
              { groupId: arg.groupId },
            ]),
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
                  postsAdapter.addOne(draft, {
                    ...data,
                    author: newPost.author,
                  });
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
      getPostsByGroupID: builder.query({
        query: ({ limit, offset, groupId } = {}) => {
          return {
            url: `/groups/${groupId}/posts`,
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
          groupId: queryArgs.groupId,
        }),
        merge: (currentCache, newItems) => {
          return postsAdapter.upsertMany(currentCache, newItems.entities);
        },
        providesTags: (result) =>
          result?.posts
            ? [
                ...result.posts.map(({ _id }) => ({
                  type: "GET_POSTS__GROUP_ID",
                  id: _id,
                })),
                { type: "GET_POSTS__GROUP_ID", id: "LIST" },
              ]
            : [{ type: "GET_POSTS__GROUP_ID", id: "LIST" }],
      }),
      likeGroupPost: builder.mutation({
        query: (postId) => ({
          url: `/groups/posts/${postId}/likes`,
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
            "getPostsByGroupID",
          );
          const patchResults = [];
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByGroupID",
              { groupId: arg.groupId },
            ]),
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
                      image: store.auth.userInfo.image,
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
      unlikeGroupPost: builder.mutation({
        query: (postId) => ({
          url: `/groups/posts/${postId}/likes`,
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
      createGroupComment: builder.mutation({
        query: ({ postId, comment }) => ({
          url: `/groups/posts/${postId}/comments`,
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
              image: store.auth.userInfo.image,
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          const userProfilePostsArgs = rootApi.util.selectCachedArgsForQuery(
            store,
            "getPostsByGroupID",
          );
          const cachingPairs = [
            ...userProfilePostsArgs.map((arg) => [
              "getPostsByGroupID",
              { groupId: arg.groupId },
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
                      currentPost.comments[commentIndex] = {
                        ...data.comment,
                        author: optimisticComment.author,
                      };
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
  useCreateGroupPostMutation,
  useGetPostsByGroupIDQuery,
  useCreateGroupCommentMutation,
  useLikeGroupPostMutation,
  useUnlikeGroupPostMutation,
} = groupPostApi;
