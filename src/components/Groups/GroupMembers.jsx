import Loading from "@/components/Loading";
import UserCard from "@/components/UserCard";
import { useGetGroupMembersQuery } from "@/services/groupApi";
import { useOutletContext, useParams } from "react-router-dom";
import GroupMemberCard from "./GroupMemberCard";

const GroupMembers = () => {
  const { groupId } = useParams();
  const { data, isFetching } = useGetGroupMembersQuery(groupId);
  const { currentUserRole } = useOutletContext();
  if (isFetching) {
    return <Loading />;
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {(data?.members || []).map(({ user, role }) => (
          <GroupMemberCard
            key={user._id}
            id={user._id}
            avatarImage={user.image}
            fullName={user.fullName}
            targetUserRole={role}
            currentUserRole={currentUserRole}
            groupId={groupId}
          />
        ))}
      </div>
    </>
  );
};
export default GroupMembers;
