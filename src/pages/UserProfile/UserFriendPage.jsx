import Loading from "@/components/Loading";
import UserCard from "@/components/UserCard";
import { useGetFriendsByUserIdQuery } from "@/services/friendApi";
import { useParams } from "react-router-dom";

const UserFriendPage = () => {
  const { userId } = useParams();
  const { data, isFetching } = useGetFriendsByUserIdQuery(userId);

  if (isFetching) {
    return <Loading />;
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {(data?.friends ?? []).map((user) => (
          <UserCard
            key={user._id}
            id={user._id}
            avatarImage={user.image}
            fullName={user.fullName}
            isShowActionButton={false}
          />
        ))}
      </div>
    </>
  );
};
export default UserFriendPage;
