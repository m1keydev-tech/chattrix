import { theme } from "@/configs/muiConfig";
import { useGetGroupDetailQuery } from "@/services/groupApi";
import { Tab, Tabs } from "@mui/material";
import { Link, Outlet, useLocation, useParams } from "react-router-dom";
import { GroupActionButtons } from "./GroupActionButtons";
import GroupJoinRequests from "./GroupJoinRequest";
import GroupBannerUploader from "./GroupBannerUploader";

function GroupDetail() {
  const { groupId } = useParams();
  const location = useLocation();
  const { data = {} } = useGetGroupDetailQuery(groupId);

  const TABS = [
    {
      label: "Discussion",
      path: "discussion",
      index: 0,
    },
    {
      label: "Members",
      path: "members",
      index: 1,
    },
  ];

  const getActiveTabIndex = (locationPath) => {
    const currentTab = TABS.find((tab) => locationPath.endsWith(tab.path));
    return currentTab ? currentTab.index : 0;
  };

  const currentTabIndex = getActiveTabIndex(location.pathname);

  // Owner || Admin || Moderator || Member

  const isMember = data?.userMembership?.isMember;
  const isRequestSent = data?.userMembership?.status === "Pending";
  const canViewPendingRequests = ["Owner", "Admin", "Moderator"].includes(
    data.userMembership?.role,
  );

  const canUpdateGroupBanner = ["Owner", "Admin"].includes(
    data.userMembership?.role,
  );

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="card relative p-0">
          {/* Banner */}
          <div className="relative">
            <img
              src={data.coverImage ?? "https://placehold.co/1920x540"}
              className="h-36 w-full object-cover sm:h-[320px]"
            />
            {canUpdateGroupBanner && (
              <GroupBannerUploader
                className="absolute right-6 bottom-6"
                groupId={groupId}
              />
            )}
          </div>

          <div className="flex justify-between gap-2 p-6">
            <div>
              <p className="text-2xl font-bold">{data.name}</p>
              <p>{data.memberCount} members</p>
            </div>
            <div>
              <GroupActionButtons
                id={data._id}
                isMember={isMember}
                isRequestSent={isRequestSent}
                role={data.userMembership?.role}
              />
            </div>
          </div>

          {isMember ? (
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
                    to={`/groups/${groupId}/${tab.path}`}
                  />
                ))}
              </Tabs>
            </div>
          ) : (
            <div className="border-dark-700 border-t px-6 py-2">
              <p>Join this group to discuss and connect with other members </p>
            </div>
          )}
        </div>
        {isMember && (
          <div className="flex gap-4">
            <div className="flex-[3]">
              <Outlet
                context={{
                  groupId: groupId,
                  currentUserRole: data.userMembership?.role,
                }}
              />
            </div>
            <div className="flex-[2] space-y-2">
              <div className="card">
                <p className="mb-3 text-lg font-bold">Introduction</p>
                <p>{data.description}</p>
              </div>
              {canViewPendingRequests && (
                <GroupJoinRequests groupId={groupId} />
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default GroupDetail;
