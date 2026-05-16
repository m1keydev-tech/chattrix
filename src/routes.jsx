import { lazy } from "react";
import RootLayout from "@pages/RootLayout.jsx";
import RegisterPage from "@pages/auth/RegisterPage";
import AuthLayout from "@pages/auth/AuthLayout";
import LoginPage from "@pages/auth/LoginPage";
import OTPVerifyPage from "@pages/auth/OTPVerifyPage";

import ProtectedLayout from "./pages/ProtectedLayout";

import SearchUsersPage from "./pages/SearchUsersPage";
import UserAboutPage from "./pages/UserProfile/UserAboutPage";
import { createBrowserRouter, Navigate } from "react-router-dom";
import AccountSettings from "./pages/AccountSettings";
import MessagePage from "./pages/MessagePage";
import ChatDetail from "./components/Messages/ChatDetail";
import GroupPage from "./pages/GroupPage";
import GroupExplore from "./components/Groups/GroupExplore";
import MyGroups from "./components/Groups/MyGroups";
import GroupDetail from "./components/Groups/GroupDetail";
import GroupDiscussion from "./components/Groups/GroupDiscussion";
import GroupMembers from "./components/Groups/GroupMembers";

const Homepage = lazy(() => import("./pages/Homepage.jsx"));
const UserProfilePage = lazy(
  () => import("./pages/UserProfile/UserProfile.jsx"),
);

const UserFriendsPage = lazy(
  () => import("./pages/UserProfile/UserFriendPage.jsx"),
);

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          {
            path: "/",
            element: <Homepage />,
          },
          {
            path: "/messages",
            element: <MessagePage />,
            children: [
              {
                path: ":userId",
                element: <ChatDetail />,
              },
            ],
          },
          {
            path: "/users/:userId",
            element: <UserProfilePage />,
            children: [
              {
                index: true,
                element: <Navigate to="about" replace />,
              },
              {
                path: "about",
                element: <UserAboutPage />,
              },
              {
                path: "friends",
                element: <UserFriendsPage />,
              },
            ],
          },
          {
            path: "/search/users",
            element: <SearchUsersPage />,
          },
          {
            path: "/settings",
            children: [
              {
                path: "account",
                element: <AccountSettings />,
              },
            ],
          },
          {
            path: "/groups",
            element: <GroupPage />,
            children: [
              {
                index: true,
                element: <Navigate to="explore" replace />,
              },
              {
                path: "explore",
                element: <GroupExplore />,
              },
              {
                path: "my-groups",
                element: <MyGroups />,
              },
              {
                path: ":groupId",
                element: <GroupDetail />,
                children: [
                  {
                    index: true,
                    element: <Navigate to="discussion" replace />,
                  },
                  {
                    path: "discussion",
                    element: <GroupDiscussion />,
                  },
                  {
                    path: "members",
                    element: <GroupMembers />,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            path: "/login",
            element: <LoginPage />,
          },
          {
            path: "/register",
            element: <RegisterPage />,
          },
          {
            path: "/verify-otp",
            element: <OTPVerifyPage />,
          },
        ],
      },
    ],
  },
]);

export default router;
