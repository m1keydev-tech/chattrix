import FriendRequest from "@/components/FriendRequest";
import PostCreation from "@/components/PostCreation";
import PostList from "@/components/PostList";
import Sidebar from "@/components/Sidebar";

function Homepage() {
  return (
    <>
      <div className="container">
        <Sidebar />
        <div className="flex flex-1 flex-col gap-3">
          <PostCreation />
          <PostList />
        </div>

        <div className="hidden w-72 sm:block">
          <FriendRequest />
        </div>
      </div>
    </>
  );
}

export default Homepage;
