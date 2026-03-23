import { TextField } from "@mui/material";
import Button from "../Button";
import { useState } from "react";
import { useSendMessagesMutation } from "@/services/messageApi";
import { useNotifications } from "@/hooks";
import { socket } from "@/context/SocketProvider";
import { Events } from "@/libs/constants";

const MessageCreation = ({ userId, messageEndRef }) => {
  const [sendMessage] = useSendMessagesMutation();
  const [newMessage, setNewMessage] = useState("");
  const { createNotification } = useNotifications();
  const handleSendMessage = async () => {
    const response = await sendMessage({
      message: newMessage,
      receiver: userId,
    }).unwrap();
    setNewMessage("");

    // Khi gửi tin nhắn đẩy Events lên server
    socket.emit(Events.CREATE_MESSAGE, response);

    createNotification({
      receiverUserId: userId,
      postId: null,
      notificationType: "MESSAGE",
      notificationTypeId: response._id,
    });

    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = (event) => {
    if (event.key === "Enter" && newMessage) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <div className="card flex gap-2 p-2">
        <TextField
          className="flex-1"
          size="small"
          placeholder="Type your message here..."
          value={newMessage}
          autoComplete="off"
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleSubmit}
        />
        <Button
          variant="contained"
          size="small"
          inputProps={{ disabled: !newMessage.trim() }}
          // isLoading={isLoading}
          onClick={handleSendMessage}
        >
          Send
        </Button>
      </div>
    </>
  );
};
export default MessageCreation;
