import UserAvatar from "@/components/UserAvatar";
import { UserActionButton } from "@/components/UserCard";
import { theme } from "@/configs/muiConfig";
import { useUserInfo } from "@/hooks";
import { useGetUserInfoByIdQuery } from "@/services/userApi";
import { Tab, Tabs } from "@mui/material";
import { Link, Outlet, useLocation, useParams } from "react-router-dom";

function UserProfile() {
  const { userId } = useParams();
  const location = useLocation();
  const { _id } = useUserInfo();
  const { data = {} } = useGetUserInfoByIdQuery(userId);
  const isMyProfile = userId === _id;
  const fullName = data?.fullName || "Unknown";

  const TABS = [
    {
      label: "About",
      path: "about",
      index: 0,
    },
    {
      label: "Friends",
      path: "friends",
      index: 1,
    },
  ];

  const getActiveTabIndex = (locationPath) => {
    const currentTab = TABS.find((tab) => locationPath.endsWith(tab.path));
    console.log(currentTab);
    return currentTab ? currentTab.index : 0;
  };

  const currentTabIndex = getActiveTabIndex(location.pathname);

  return (
    <>
      <div className="container flex-col">
        <div className="card relative p-0">
          {/* Banner */}
          <img
            src={data.coverImage ?? "https://placehold.co/1920x540"}
            className="h-36 w-full object-cover sm:h-[320px]"
          />
          {/* Avatar */}
          <div className="absolute flex w-full -translate-y-1/3 transform flex-col items-center sm:-translate-y-1/2 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col items-center justify-center gap-3 px-6 sm:flex-row sm:items-end sm:justify-start">
              <UserAvatar
                name={fullName}
                src={data.image}
                className="!h-24 !w-24 border-4 border-white !text-7xl font-semibold sm:!h-44 sm:!w-44"
              />

              <div className="text-center sm:text-left">
                <p className="max-w-80 truncate text-xl leading-tight font-semibold text-gray-900 sm:text-3xl">
                  {fullName}
                </p>

                <p className="text-sm text-gray-500">
                  <Link to={`/users/${userId}/friends`}>
                    {data.totalFriends || 0} friends
                  </Link>
                </p>
              </div>
            </div>
            <div className="px-4">
              {!isMyProfile && (
                <UserActionButton
                  userId={userId}
                  requestSent={data?.requestSent}
                  requestReceived={data?.requestReceived}
                  isFriend={data?.isFriend}
                />
              )}
            </div>
          </div>
          {/* Tabs */}
          <div className="pt-40 sm:pt-28">
            <div className="border-dark-700 border-t px-6 py-2">
              <Tabs
                value={currentTabIndex}
                sx={{
                  "&& .MuiTabs-indicator": {
                    display: "none",
                  },
                  "&& .Mui-selected": {
                    backgroundColor: theme.palette.primary.main,
                    color: "#fff",
                    borderRadius: "5px",
                  },
                  "&& .MuiTab-root": {
                    minHeight: "auto",
                  },
                }}
                onChange={() => {}}
                className="!border-0 !text-gray-700"
                TabIndicatorProps={{ className: "!bg-primary-main" }}
              >
                {/* <Tab label="About" className="!text-base !font-semibold" />
                <Tab label="Friends" className="!text-base !font-semibold" /> */}
                {TABS.map((tab) => (
                  <Tab
                    key={tab.index}
                    label={tab.label}
                    className="!text-base !font-semibold"
                    LinkComponent={Link}
                    to={`/users/${userId}/${tab.path}`}
                  />
                ))}
              </Tabs>
            </div>
          </div>
        </div>
        <Outlet context={{ userData: data, isMyProfile }} />
      </div>
    </>
  );
}

export default UserProfile;
