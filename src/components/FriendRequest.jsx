import { socket } from "@/context/SocketProvider";
import {
  useAcceptFriendRequestMutation,
  useCancelFriendRequestMutation,
  useGetPendingFriendRequestQuery,
} from "@/services/friendApi";
import { Check, Close } from "@mui/icons-material";
import { useEffect } from "react";
import Button from "./Button";
import { Events } from "@/libs/constants";
import UserAvatar from "./UserAvatar";

const FriendRequestItem = ({ fullName, id, userAvatarSrc }) => {
  const [acceptFriendRequest, { isLoading: isAccepting }] =
    useAcceptFriendRequestMutation();
  const [cancelFriendRequest, { isLoading: isCanceling }] =
    useCancelFriendRequestMutation();
  return (
    <div className="flex gap-3">
      <UserAvatar name={fullName} src={userAvatarSrc} />

      <div>
        <p className="leading-tight font-semibold text-gray-900">{fullName}</p>
        <div className="mt-2 flex gap-2">
          <Button
            variant="contained"
            size="small"
            onClick={() => acceptFriendRequest(id)}
            icon={<Check className="mr-1" fontSize="small" />}
            isLoading={isAccepting}
          >
            Accept
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => cancelFriendRequest(id)}
            icon={<Close className="mr-1" fontSize="small" />}
            isLoading={isCanceling}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

const FriendRequest = () => {
  const { data = [], refetch } = useGetPendingFriendRequestQuery();

  useEffect(() => {
    socket.on(Events.FRIEND_REQUEST_RECEIVED, (data) => {
      console.log("friendRequestReceived", { data });
      if (data.from) {
        refetch();
      }
    });
  }, []);

  return (
    <div className="card">
      <p className="text-bold mb-4">Friends Request</p>
      <div className="space-y-4">
        {data.slice(0, 5).map((users) => {
          return (
            <FriendRequestItem
              key={users._id}
              fullName={users.fullName}
              id={users._id}
              userAvatarSrc={users.image}
            />
          );
        })}
      </div>
    </div>
  );
};
export default FriendRequest;
