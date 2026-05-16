import { useUserInfo } from "@/hooks";
import { useLazyLoadGroupPosts } from "@/hooks/useLazyLoadGroupPost";
import Post from "../Post";
import Loading from "../Loading";
import {
  useCreateGroupCommentMutation,
  useLikeGroupPostMutation,
  useUnlikeGroupPostMutation,
} from "@/services/groupPostApi";

const GroupPostList = ({ groupId }) => {
  const { isFetching, posts } = useLazyLoadGroupPosts({ groupId });

  const [likePost] = useLikeGroupPostMutation();
  const [unlikePost] = useUnlikeGroupPostMutation();
  const [createComment] = useCreateGroupCommentMutation();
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
                await likePost(postId).unwrap();
              } catch (err) {
                console.error("Like/unlike/createNotification failed:", err);
              }
            }}
            onComment={async ({ comment, postId }) => {
              await createComment({
                comment,
                postId,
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

export default GroupPostList;
