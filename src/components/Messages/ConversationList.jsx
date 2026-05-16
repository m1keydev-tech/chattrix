import { useUserInfo } from "@/hooks";
import { useGetConversationsQuery } from "@/services/messageApi";
import { Link, useParams } from "react-router-dom";
import UserAvatar from "../UserAvatar";
import TimeAgo from "../TimeAgo";
import classNames from "classnames";
import { Circle } from "@mui/icons-material";
import { safeText } from "@/helpers";

const ConversationList = () => {
  const { data: conversation = [] } = useGetConversationsQuery(undefined);
  const { userId: activeUserId } = useParams();
  const { _id: currentUserID } = useUserInfo();
  console.log(conversation);
  return (
    <>
      <div className="card flex h-[calc(100vh-150px)] flex-col overflow-y-auto p-0">
        {conversation.map((conversation) => {
          const partner =
            conversation.sender._id === currentUserID
              ? conversation.receiver
              : conversation.sender;

          const isActive = activeUserId === partner._id;
          const isUnread =
            !conversation?.seen && conversation?.sender._id !== currentUserID;
          return (
            <Link to={`/messages/${partner?._id}`} key={partner._id}>
              <div
                className={classNames(
                  "relative flex items-center gap-2 px-4 py-4",
                  {
                    "bg-primary-main text-white transition-all": isActive,
                  },
                )}
              >
                <UserAvatar
                  name={partner.fullName}
                  src={partner?.image}
                  className={classNames("", {
                    "border border-white": isActive,
                  })}
                />
                <div className="w-full">
                  <div className="items-centers flex justify-between">
                    <p
                      className={classNames(
                        "font-semibold",
                        isUnread ? "font-semibold" : "",
                      )}
                    >
                      {partner.fullName}
                    </p>
                    <TimeAgo
                      date={conversation.createdAt}
                      className={classNames("text-dark-700 text-xs", {
                        "text-white": isActive,
                        "font-medium": isUnread,
                      })}
                    />
                  </div>
                  <p
                    className={classNames("text-dark-700 text-sm", {
                      "text-white": isActive,
                      "font-bold text-black": isUnread,
                    })}
                  >
                    {conversation.sender._id === currentUserID ? (
                      <span>You: </span>
                    ) : null}
                    {safeText(conversation.message)}
                  </p>
                </div>
                {isUnread && (
                  <Circle className="bg-primary text-primary absolute top-1/2 right-4 ml-1 !h-2 !w-2" />
                )}{" "}
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
};
export default ConversationList;
