import { Events } from "@/libs/constants";
import { generateNotificationMessage } from "@/libs/utils";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
import { rootApi } from "@/services/rootApi";
import { createContext, useContext, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";

// eslint-disable-next-line react-refresh/only-export-components
export const socket = io("https://api.holetex.com", {
  autoConnect: false,
  path: "/v1/we-connect/socket.io",
});

const SocketContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useSocketContext = () => {
  return useContext(SocketContext);
};

const SocketProvider = ({ children }) => {
  const token = useSelector((store) => store.auth.accessToken);
  const dispatch = useDispatch();
  useEffect(() => {
    socket.auth = { token };
    socket.connect();

    socket.on("connect", () => {
      console.log("Connected to socket server");
    });
    socket.on("disconnect", () => {
      console.log("Disconnected to socket server");
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    socket.on(Events.CREATE_NOTIFICATION_REQUEST, (data) => {
      console.log("Received CREATE_NOTIFICATION_REQUEST:", data);
      // Xử lý dữ liệu nhận được từ server nếu cần
      dispatch(
        rootApi.util.updateQueryData("getNotifications", undefined, (draft) => {
          let newData = { ...data };
          if (newData.userName) {
            // Custom object author for request sent of group
            newData.author = {
              _id: newData.userId,
              fullName: newData.userName,
              image: newData.userImage,
            };
          }
          draft.notifications.unshift(data);
        }),
      );

      dispatch(
        openSnackbar({
          type: "info",
          message: generateNotificationMessage(data),
        }),
      );
    });

    // Socket từ server trả về cho người nhận
    socket.on(Events.SEND_MESSAGE, (data) => {
      // 1 conversation item, và 1 message
      dispatch(
        rootApi.util.updateQueryData(
          "getMessages",
          { userId: data.sender._id },
          (draft) => {
            draft.messages.push(data);
          },
        ),
      );

      dispatch(
        rootApi.util.updateQueryData("getConversations", undefined, (draft) => {
          // Tìm current converstation mới nhất
          let currentConversationIndex = draft.findIndex(
            (message) =>
              message.sender._id === data.sender._id ||
              message.receiver._id === data.sender._id,
          );

          // console.log(currentConversationIndex);
          if (currentConversationIndex !== -1) {
            // neu như conversation index = 0 thì nó là giá trị falsy cho nên nó không chạy vào điều kiện if (currentConversationIndex)
            draft.splice(currentConversationIndex, 1); // xóa thằng index = 0 => ví dụ như currentIndex = 2 - [0,1,2] => [0,1]
          }

          draft.unshift(data); // thêm data vào đầu mảng draft
          // [0,1,2] -> với thằng 0 là data mới nhất
          // draft.messages.push(data);
        }),
      );

      dispatch(
        openSnackbar({
          type: "info",
          message: generateNotificationMessage(data),
        }),
      );
    });

    return () => {
      socket.off(Events.CREATE_NOTIFICATION_REQUEST);
    };
  }, [dispatch]);

  return (
    <>
      <SocketContext.Provider value={{}}>{children}</SocketContext.Provider>
    </>
  );
};
export default SocketProvider;
