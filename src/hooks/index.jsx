import { logout } from "@/redux/slice/authSlice";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useMediaQuery, useTheme } from "@mui/material";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { throttle } from "lodash";
import {
  useGetPostQuery,
  useGetPostsByAuthorByIDQuery,
} from "@/services/postApi";
import { useCreateNotificationMutation } from "@/services/notificationApi";
import { socket } from "@/context/SocketProvider";
import { Events } from "@/libs/constants";

export const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logOut = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return { logOut };
};

export const useUserInfo = () => {
  return useSelector((state) => state.auth.userInfo);
};

export const useDetectLayout = () => {
  const theme = useTheme();
  const isMinimizeLayout = useMediaQuery(theme.breakpoints.down("md"));

  return { isMinimizeLayout };
};

export const useLazyLoadPosts = ({ userId }) => {
  const [offset, setOffset] = useState(0);
  const limit = 10;
  const [hasMore, setHasMore] = useState(true);

  const {
    data: userProfileData = {},
    isFetching: isUserProfileFetching,
    refetch: refetchUserProfile,
  } = useGetPostsByAuthorByIDQuery(
    { limit, offset, userId: userId },
    { skip: !userId },
  );

  const {
    data: allPostsData = {},
    isFetching: isAllPostsFetching,
    refetch: refetchAllPosts,
  } = useGetPostQuery({ limit, offset }, { skip: !!userId });

  const data = userId ? userProfileData : allPostsData;
  const isFetching = userId ? isUserProfileFetching : isAllPostsFetching;
  const refetch = userId ? refetchUserProfile : refetchAllPosts;
  const posts = (data.ids || []).map((id) => data.entities[id]);
  const previousPostCountRef = useRef(0);
  useEffect(() => {
    if (!isFetching && data && hasMore) {
      if (userId) {
        if (data.ids.length === data.meta.total) {
          setHasMore(false);
        }
      } else {
        const currentPostCount = data.ids.length;
        const newFetchCount = currentPostCount - previousPostCountRef.current;
        if (newFetchCount === 0) {
          setHasMore(false);
        } else {
          previousPostCountRef.current = currentPostCount;
          setHasMore(true);
        }
      }
    }
  }, [data, isFetching, hasMore, userId]);

  const loadMore = useCallback(() => {
    setOffset((offset) => {
      return offset + limit;
    });
    refetch();
  }, []);

  useInfiniteScroll({
    hasMore,
    loadMore,
    isFetching,
    offset,
  });

  return { hasMore, loadMore, isFetching, posts };
};

export const useInfiniteScroll = ({
  hasMore,
  loadMore,
  isFetching,
  threshold = 50,
  throttleMs = 500,
}) => {
  const handleScroll = useMemo(() => {
    return throttle(() => {
      const scrollTop = document.documentElement.scrollTop; // top viewport
      const scrollHeight = document.documentElement.scrollHeight; // all height of web
      const clientHeight = document.documentElement.clientHeight; // viewport

      if (!hasMore) {
        return;
      }

      if (clientHeight + scrollTop + threshold >= scrollHeight && !isFetching) {
        loadMore();
      }
    }, throttleMs);
  }, [hasMore, isFetching, loadMore, threshold, throttleMs]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      handleScroll.cancel();
    };
  }, [handleScroll]);
};

export const useNotifications = () => {
  const [createNotificationMutation] = useCreateNotificationMutation();
  const { _id: currentUserId } = useUserInfo();
  async function createNotification({
    receiverUserId,
    postId,
    notificationType,
    notificationTypeId,
  }) {
    if (receiverUserId === currentUserId) {
      return;
    }
    const notification = await createNotificationMutation({
      userId: receiverUserId,
      postId,
      notificationType,
      notificationTypeId,
    }).unwrap();

    socket.emit(Events.CREATE_NOTIFICATION, {
      ...notification,
      testing: false,
    }); // ngăn chặn spam notify khi gửi tin nhắn ( sau 5 phút thì mới gửi thông báo)
  }

  return {
    createNotification,
  };
};
