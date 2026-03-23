import { useUserInfo } from "@/hooks";
import {
  ThumbUp,
  ChatBubbleOutline,
  MoreHoriz,
  Send,
} from "@mui/icons-material";
import { Button, Icon, IconButton, TextField } from "@mui/material";
import classNames from "classnames";
import { useState } from "react";
import { Link } from "react-router-dom";
import UserAvatar from "./UserAvatar";
import TimeAgo from "./TimeAgo";

const Post = ({
  id,
  authorId,
  fullName = "",
  createdAt = "",
  content = "",
  image = "",
  avatarSrc = "",
  likes = [],
  isLiked = false,
  comments = [],
  onLike = () => {},
  onComment = () => {},
}) => {
  // const firstChar = name.trim()?.[0]?.toUpperCase() || "?";
  const userInfo = useUserInfo();
  const [isCommentBoxOpen, setIsCommentBoxOpen] = useState(false);
  const [comment, setComment] = useState("");
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div className="flex gap-3">
          <Link to={`/users/${authorId}`}>
            {/* <Avatar className="!bg-primary-main !h-11 !w-11 font-semibold">
                {firstChar}
              </Avatar> */}
            <UserAvatar isMyAvatar={false} name={fullName} src={avatarSrc} />
          </Link>

          <div>
            <Link to={`/users/${authorId}`}>
              <p className="leading-tight font-semibold text-gray-900">
                {fullName || "Unknown"}
              </p>
            </Link>

            <div className="text-sm text-gray-500">
              {/* {createdAt ? dayjs(createdAt).format("DD/MM/YYYY HH:mm") : "-"} */}
              <TimeAgo date={createdAt} />
            </div>
          </div>
        </div>

        <IconButton size="small">
          <MoreHoriz className="text-gray-500" />
        </IconButton>
      </div>

      {content && (
        <p className="mt-3 leading-relaxed whitespace-pre-wrap text-gray-800">
          {content}
        </p>
      )}

      {image && (
        <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
          <img
            src={image}
            alt="Post"
            loading="lazy"
            className="max-h-[420px] w-full object-cover"
          />
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <ThumbUp fontSize="small" />
          </div>
          <span>{likes.length}</span>
        </div>

        <span>{comments.length} Comments</span>
      </div>

      <div className="my-3 h-px bg-gray-200" />

      <div className="flex gap-2">
        <Button
          fullWidth
          variant={isLiked ? "outlined" : "text"}
          startIcon={<ThumbUp />}
          className={classNames(
            "!rounded-xl !py-2 !font-semibold !normal-case hover:bg-gray-100",
            { "!text-primary-main": isLiked, "!text-gray-700": !isLiked },
          )}
          onClick={() => onLike(id)}
        >
          Like
        </Button>

        <Button
          fullWidth
          startIcon={<ChatBubbleOutline />}
          className="!rounded-xl !py-2 !font-semibold text-gray-700 !normal-case hover:bg-gray-100"
          onClick={() => setIsCommentBoxOpen(!isCommentBoxOpen)}
        >
          Comment
        </Button>
      </div>
      {isCommentBoxOpen && (
        <>
          <div className="max-h-48 overflow-y-auto">
            {[...comments].reverse().map((cmt) => (
              <div key={cmt._id} className="mt-2 flex gap-2 px-4 py-2">
                {/* <Avatar className="!bg-primary-main">
                  {cmt.author?.fullName?.[0]?.toUpperCase()}
                </Avatar> */}

                <UserAvatar
                  className="!h-8 !w-8"
                  // isMyAvatar={false}
                  name={cmt.author?.fullName}
                  src={cmt.author?.image}
                />
                <div>
                  <div className="flex items-center gap-1">
                    <p className="leading-tight font-semibold text-gray-900">
                      {cmt.author?.fullName || "Unknown"}
                    </p>
                    <div className="text-xs text-gray-500">
                      {/* {cmt.createdAt
                        ? dayjs(cmt.createdAt).format("DD/MM/YYYY HH:mm")
                        : "-"} */}
                      <TimeAgo date={cmt.createdAt} />
                    </div>
                  </div>

                  <p className="mt-1 text-gray-800">{cmt.comment}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="card flex gap-2">
            <UserAvatar
              isMyAvatar={true}
              name={userInfo.fullName}
              src={userInfo.image}
              className="!h-8 !w-8"
            />
            {/* <Avatar className="!bg-primary-main">
              {userInfo.fullName?.[0]?.toUpperCase()}
            </Avatar> */}
            <TextField
              className="flex-1"
              size="small"
              placeholder="Comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <IconButton
              disabled={!comment}
              onClick={() => {
                onComment({ comment, postId: id });
                setComment("");
                // setIsCommentBoxOpen(false);
              }}
              data-testid="send-comment-button"
            >
              <Send className="text-primary-main" />
            </IconButton>
          </div>
        </>
      )}
    </div>
  );
};

export default Post;
