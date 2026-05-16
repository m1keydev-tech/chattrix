import { Check, Close } from "@mui/icons-material";

import {
  useGetGroupPendingRequestQuery,
  useResponseGroupPendingRequestMutation,
} from "@/services/groupApi";
import Button from "../Button";
import UserAvatar from "../UserAvatar";

const GroupJoinRequestItem = ({ fullName, id, userAvatarSrc, groupId }) => {
  const [responsePendingRequest] = useResponseGroupPendingRequestMutation();
  return (
    <div className="flex gap-3">
      <UserAvatar name={fullName} src={userAvatarSrc} />

      <div>
        <p className="leading-tight font-semibold text-gray-900">{fullName}</p>
        <div className="mt-2 flex gap-2">
          <Button
            variant="contained"
            size="small"
            onClick={() =>
              responsePendingRequest({ groupId, userId: id, approve: true })
            }
            icon={<Check className="mr-1" fontSize="small" />}
          >
            Accept
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() =>
              responsePendingRequest({ groupId, userId: id, approve: false })
            }
            icon={<Close className="mr-1" fontSize="small" />}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

const GroupJoinRequests = ({ groupId }) => {
  const { data = {} } = useGetGroupPendingRequestQuery(groupId);

  return (
    <div className="card">
      <p className="text-bold mb-4">Pending Request</p>
      <div className="space-y-4">
        {(data.pendingRequests || []).map(({ user }) => {
          // destructuring
          return (
            <GroupJoinRequestItem
              key={user._id}
              fullName={user.fullName}
              id={user._id}
              userAvatarSrc={user.image}
              groupId={groupId}
            />
          );
        })}
      </div>
    </div>
  );
};
export default GroupJoinRequests;
