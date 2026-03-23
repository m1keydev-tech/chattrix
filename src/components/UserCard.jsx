import { socket } from "@/context/SocketProvider";
import { Events } from "@/libs/constants";
import {
  useAcceptFriendRequestMutation,
  useCancelFriendRequestMutation,
  useSendFriendRequestMutation,
  useUnfriendRequestMutation,
} from "@/services/friendApi";
import {
  Check,
  Close,
  MessageOutlined,
  PersonAdd,
  PersonRemove,
} from "@mui/icons-material";
import { CircularProgress } from "@mui/material";
import { Link } from "react-router-dom";
import Button from "./Button";
import UserAvatar from "./UserAvatar";
export function UserActionButton({
  userId,
  isFriend,
  requestSent,
  requestReceived,
}) {
  const [sendFriendRequest, { isLoading: isAddingFriend }] =
    useSendFriendRequestMutation();
  const [acceptFriendRequest, { isLoading: isAccepting }] =
    useAcceptFriendRequestMutation();
  const [cancelFriendRequest, { isLoading: isCanceling }] =
    useCancelFriendRequestMutation();
  const [unfriendRequest, { isLoading: isUnfriending }] =
    useUnfriendRequestMutation();

  if (isFriend) {
    return (
      <div className="mt-2 flex gap-2 space-x-2">
        <Button
          variant="contained"
          size="small"
          className="w-full"
          onClick={() => unfriendRequest(userId)}
          isLoading={isUnfriending}
        >
          <PersonRemove className="mr-1" fontSize="small" />
          Unfriend
        </Button>
        <Button
          variant="contained"
          size="small"
          className="w-full"
          inputProps={{ component: Link, to: `/messages/${userId}` }}
        >
          <MessageOutlined className="mr-1" fontSize="small" />
          Message
        </Button>
      </div>
    );
  }

  if (requestSent) {
    return (
      <Button variant="contained" size="small" disabled>
        <Check className="mr-1" fontSize="small" />
        Request Sent
      </Button>
    );
  }

  if (requestReceived) {
    return (
      <div className="mt-2 flex gap-2">
        <Button
          variant="contained"
          size="small"
          onClick={() => acceptFriendRequest(userId)}
          icon={<Check className="mr-1" fontSize="small" />}
          isLoading={isAccepting}
        >
          Accept
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => cancelFriendRequest(userId)}
          icon={<Close className="mr-1" fontSize="small" />}
          isLoading={isCanceling}
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <Button
      variant="outlined"
      onClick={async () => {
        (await sendFriendRequest(userId).unwrap(), // Chờ request id này xong thì emit socket
          socket.emit(Events.FRIEND_REQUEST_SENT, {
            // emit key string cho server, server trigger refetch lai component
            receiverId: userId,
          }));
      }}
      disabled={isAddingFriend}
    >
      {isAddingFriend ? (
        <CircularProgress className="mr-1 animate-spin" size="16px" />
      ) : (
        <PersonAdd className="mr-1" fontSize="small" />
      )}
      Add Friend
    </Button>
  );
}
const UserCard = ({
  id,
  isFriend,
  fullName = "",
  avatarImage,
  requestSent,
  requestReceived,
  isShowActionButton = true,
}) => {
  return (
    <div className="card flex flex-col items-center">
      {/* <Avatar className="!bg-primary-main mb-3 !h-12 !w-12">
        {fullName?.[0]?.toUpperCase()}
      </Avatar> */}
      <UserAvatar
        name={fullName}
        src={avatarImage}
        className="mb-3 !h-12 !w-12"
      />
      <Link to={`/users/${id}`}>
        <p className="text-center text-lg font-bold">{fullName}</p>
        <div className="!mt-4">
          {isShowActionButton && (
            <UserActionButton
              userId={id}
              requestSent={requestSent}
              requestReceived={requestReceived}
              isFriend={isFriend}
            />
          )}
        </div>
      </Link>
    </div>
  );
};
export default UserCard;
