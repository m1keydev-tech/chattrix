import { useSearchParams } from "react-router-dom";
import UserCard from "@/components/UserCard";
import { useSearchUsersQuery } from "@/services/rootApi";
import FriendRequest from "@/components/FriendRequest";

const SearchUsersPage = () => {
  const [params] = useSearchParams();
  const searchTerm = params.get("q") ?? "";

  const { data } = useSearchUsersQuery(
    { offset: 0, limit: 10, searchQuery: searchTerm },
    { skip: !searchTerm.trim() },
  );

  return (
    <div className="container flex-col">
      <p className="text-xl font-bold">Search</p>
      {/* <FriendRequest /> */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {(data?.users ?? []).map((user) => (
          <UserCard
            key={user._id}
            id={user._id}
            fullName={user.fullName}
            avatarImage={user.image}
            isFriend={user.isFriend}
            requestSent={user.requestSent}
            requestReceived={user.requestReceived}
          />
        ))}
      </div>
    </div>
  );
};

export default SearchUsersPage;
