import ConversationList from "@/components/Messages/ConversationList";
import { Outlet } from "react-router-dom";

const MessagePage = () => {
  // /message/:userId : Thì mới hiển thị Chat Detail (children của MessagePage)
  return (
    <>
      <div className="container">
        <div className="sm:flex-1">
          <ConversationList />
        </div>
        <div className="sm:flex-[3]">
          {/* <ChatDetail /> */}
          <Outlet />
        </div>
      </div>
    </>
  );
};
export default MessagePage;
