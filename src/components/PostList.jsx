import Post from "./Post";
import Loading from "./Loading";
import { useLazyLoadPosts, useNotifications, useUserInfo } from "@/hooks";
import {
  useCreateCommentMutation,
  useLikePostMutation,
  useUnlikePostMutation,
} from "@/services/postApi";

const PostList = ({ userId }) => {
  const { isFetching, posts } = useLazyLoadPosts({ userId });

  const [likePost] = useLikePostMutation();
  const [unlikePost] = useUnlikePostMutation();
  const { createNotification } = useNotifications();
  const [createComment] = useCreateCommentMutation();
  const { _id } = useUserInfo();

  return (
    <div className="flex flex-col gap-4">
      {(posts || []).map((post) => {
        const postId = post._id;

        const myLike = (post.likes || []).find((like) => {
          const authorId =
            typeof like?.author === "string" ? like.author : like?.author?._id;
          return authorId === _id;
        });

        const isLiked = !!myLike;

        const postAuthorId =
          typeof post.author === "string" ? post.author : post.author?._id;

        return (
          <Post
            id={postId}
            key={postId}
            isLiked={isLiked}
            avatarSrc={post.author?.image}
            fullName={post.author.fullName}
            authorId={postAuthorId}
            onLike={async () => {
              try {
                if (isLiked) {
                  await unlikePost(postId).unwrap();
                  return;
                }

                const likeRes = await likePost(postId).unwrap();
                await createNotification({
                  receiverUserId: postAuthorId,
                  postId: postId,
                  notificationType: "like",
                  notificationTypeId: likeRes._id,
                }).unwrap();
              } catch (err) {
                console.error("Like/unlike/createNotification failed:", err);
              }
            }}
            onComment={async ({ comment, postId }) => {
              const commentRes = await createComment({
                comment,
                postId,
              }).unwrap();
              await createNotification({
                receiverUserId: postAuthorId,
                postId: postId,
                notificationType: "comment",
                notificationTypeId: commentRes._id,
              }).unwrap();
            }}
            {...post}
          />
        );
      })}

      {isFetching && <Loading />}
    </div>
  );
};

export default PostList;
