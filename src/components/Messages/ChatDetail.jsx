import { useUserInfo } from "@/hooks";
import {
  useGetMessagesQuery,
  useMarkConversationAsSeenMutation,
} from "@/services/messageApi";
import classNames from "classnames";
import dayjs from "dayjs";
import { useParams } from "react-router-dom";
import MessageCreation from "./MessageCreation";
import { useEffect, useMemo, useRef } from "react";
import { useGetUserInfoByIdQuery } from "@/services/userApi";
import UserAvatar from "../UserAvatar";
import { IconButton } from "@mui/material";
import { Videocam } from "@mui/icons-material";
import { useVideoCallContext } from "@/context/VideoCallProvider";
import { safeText } from "@/helpers";

const ChatDetail = () => {
  const { userId } = useParams();
  const { _id: currentUserID } = useUserInfo();

  const { data: partnerInfo } = useGetUserInfoByIdQuery(userId);

  const messageEndRef = useRef();

  const { startCall } = useVideoCallContext();

  const [markConversationAsSeen] = useMarkConversationAsSeenMutation();
  const { data = { messages: [], pagination: {} } } = useGetMessagesQuery(
    {
      userId,
      offset: 0,
      limit: 100,
    },
    // { pollingInterval: 2000 },
  );

  useEffect(() => {
    if (userId) {
      markConversationAsSeen(userId);
      setTimeout(() => {
        messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  }, [markConversationAsSeen, userId]);

  const getGroupMessages = (messages) => {
    // Convert Array to Object => group message by date
    const groupedByDate = messages.reduce((group, msg) => {
      const date = dayjs(msg.createdAt).format("MM-DD-YYYY");

      if (!group[date]) {
        group[date] = [];
      }

      group[date].push(msg);
      return group;
    }, {});

    // group message by time
    const fullyGrouped = {};

    Object.entries(groupedByDate).forEach(([date, dateMessages]) => {
      fullyGrouped[date] = [];

      let groupedByMinutes = null;

      dateMessages.forEach((msg) => {
        const messageTime = dayjs(msg.createdAt);

        // kiem tra xem co nen tao 1 group moi hay khong
        if (
          !groupedByMinutes ||
          groupedByMinutes.senderId !== msg.sender._id ||
          messageTime.diff(dayjs(groupedByMinutes.endTime), "minute") > 2
        ) {
          groupedByMinutes = {
            senderId: msg.sender._id,
            startTime: msg.createdAt,
            endTime: msg.createdAt,
            messages: [msg],
          };

          fullyGrouped[date].push(groupedByMinutes);
        } else {
          groupedByMinutes.messages.push(msg);
          groupedByMinutes.endTime = msg.createdAt;
        }
      });
    });

    return fullyGrouped;
  };

  const groupedMessages = useMemo(() => {
    setTimeout(() => {
      messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 300);
    return getGroupMessages(data.messages);
  }, [data.messages]);
  // console.log({ data, groupedMessages });

  return (
    <>
      <div className="bg-dark-600 flex h-[calc(100vh-150px)] flex-col pt-0">
        {/* Header */}
        {partnerInfo && (
          <div className="border-dark-700 -mx-4 flex justify-between border-b bg-white px-7 py-3 shadow">
            <div className="flex items-center">
              <UserAvatar name={partnerInfo.fullName} src={partnerInfo.image} />
              <p className="ml-3 font-medium">{partnerInfo.fullName}</p>
            </div>
            <IconButton
              onClick={() => {
                startCall(userId);
              }}
            >
              <Videocam />
            </IconButton>
          </div>
        )}
        {/* Body */}
        <div className="flex max-h-[calc(100%-65px)] flex-1 flex-col justify-between">
          <div className="mt-4 flex flex-1 flex-col gap-2 overflow-y-auto pb-6">
            {Object.entries(groupedMessages).map(([date, groupsByMinutes]) => {
              {
                /* console.log({ date, groupsByMinutes }); */
              }
              return (
                <div key={date}>
                  <div className="mb-2 flex justify-center">
                    <p className="text-dark-800 bg-gray-100 px-3 py-1 text-xs">
                      {dayjs(date).format("MMMM D, YYYY")}
                    </p>
                  </div>
                  <div className="space-y-2">
                    {groupsByMinutes.map((group) => {
                      return (
                        <div
                          key={`${date}-${group.startTime}`}
                          className="space-y-0.5"
                        >
                          {group.messages.map((msg, index) => {
                            const isLastIndex =
                              index === group.messages.length - 1;
                            {
                              /* const isFirstIndex = index === 0; */
                            }
                            const isOwn = msg.sender._id === currentUserID;
                            return (
                              <div
                                key={msg._id}
                                className={classNames(
                                  "flex",
                                  isOwn ? "justify-end" : "justify-start",
                                )}
                              >
                                <div
                                  className={classNames(
                                    "max-w-[70%] rounded-lg px-4 py-2",
                                    isOwn
                                      ? "bg-primary-main text-white"
                                      : "bg-white shadow",
                                  )}
                                >
                                  <p>{safeText(msg.message)}</p>
                                  {isLastIndex && (
                                    <p
                                      className={classNames(
                                        "mt-1 text-right text-xs",
                                        isOwn
                                          ? "text-white/80"
                                          : "text-dark-700",
                                      )}
                                    >
                                      {dayjs(msg.createdAt).format("HH:mm")}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {/* {data.messages.map((msg) => {
            return (
              <div
                key={msg._id}
                className={classNames(
                  "flex",
                  msg.sender._id === currentUserID
                    ? "justify-end"
                    : "justify-start",
                )}
              >
                <div
                  className={classNames(
                    "max-w-[70%] rounded-lg px-4 py-2",
                    msg.sender._id === currentUserID
                      ? "bg-primary-main text-white"
                      : "bg-white shadow",
                  )}
                >
                  <p>{msg.message}</p>
                  <p
                    className={classNames(
                      "mt-1 text-right text-xs",
                      msg.sender._id === currentUserID
                        ? "text-white/80"
                        : "text-dark-700",
                    )}
                  >
                    {dayjs(msg.createdAt).format("HH:mm")}
                  </p>
                </div>
              </div>
            );
          })} */}
            <div ref={messageEndRef} />
          </div>
          <MessageCreation userId={userId} messageEndRef={messageEndRef} />
        </div>
      </div>
    </>
  );
};
export default ChatDetail;
