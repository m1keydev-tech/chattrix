import { useGetNotificationsQuery } from "@/services/notificationApi";
import { Circle, Notifications } from "@mui/icons-material";
import { Badge, IconButton, Menu, MenuItem } from "@mui/material";
import { useState } from "react";
import { Link } from "react-router-dom";
import TimeAgo from "./TimeAgo";
import UserAvatar from "./UserAvatar";

const NotificationItem = ({ notify, onClick }) => {
  if (notify.group && notify.notificationType === "GROUP_JOIN_REQUEST") {
    return (
      <Link
        to={`/user/${notify?.author?._id}`}
        className="font-medium"
        onClick={() => onClick()}
      >
        <div className="flex items-center">
          <UserAvatar
            name={notify.author?.fullName}
            src={notify.author?.image}
          />
          <div>
            <div>
              <p className="inline-block font-semibold">
                {notify.author?.fullName}
              </p>
              request to join a group
            </div>
            <TimeAgo
              date={notify.createdAt}
              className="text-dark-700 -mt-[1px] text-xs"
            />
          </div>
        </div>
        ;
      </Link>
    );
  }

  // console.log(notify);
  if (notify.like)
    return (
      <Link
        to={`/user/${notify?.author?._id}`}
        className="font-medium"
        onClick={() => onClick()}
      >
        <div className="flex items-center">
          <UserAvatar
            name={notify.author?.fullName}
            src={notify.author?.image}
          />
          <div>
            <div>
              <p className="inline-block font-semibold">
                {notify.author?.fullName}
              </p>
              liked a post {""}
            </div>
            <TimeAgo
              date={notify.createdAt}
              className="text-dark-700 -mt-[1px] text-xs"
            />
          </div>
        </div>
        ;
      </Link>
    );

  if (notify.comment)
    return (
      <Link
        to={`/user/${notify?.author?._id}`}
        className="font-medium"
        onClick={() => onClick()}
      >
        <div className="flex items-center">
          <UserAvatar
            name={notify.author?.fullName}
            src={notify.author?.image}
          />
          <div>
            <div>
              <p className="inline-block font-semibold">
                {notify.author?.fullName}
              </p>
              commented a post {""}
            </div>

            <TimeAgo
              date={notify.createdAt}
              className="text-dark-700 -mt-[1px] text-xs"
            />
          </div>
        </div>
      </Link>
    );

  if (notify.message) {
    return (
      <Link
        to={`/messages/${notify.author?._id}`}
        className="font-medium"
        onClick={() => onClick()}
      >
        <div className="flex items-center gap-2">
          <UserAvatar
            name={notify.author?.fullName}
            src={notify.author?.image}
          />
          <div>
            <div>
              <p className="inline-block font-semibold">
                {notify.author?.fullName}
              </p>
              sent a message {""}
            </div>
            <TimeAgo
              date={notify.createdAt}
              className="text-dark-700 -mt-[1px] text-sm"
            />
          </div>
        </div>
      </Link>
    );
  }

  return "";
};

const NotificationsPanel = () => {
  const { data = {} } = useGetNotificationsQuery();
  const [anchorEl, setAnchorEl] = useState(null);
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  const newNotificationCount =
    (data?.notifications || []).filter((notify) => !notify?.seen)?.length || 0;

  const renderNotificationsMenu = (
    <Menu
      open={!!anchorEl}
      anchorEl={anchorEl}
      onClose={handleMenuClose}
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      classes={{ paper: "!min-w-80 !max-h-80 overflow-y-auto" }}
      className="!min-w-0"
    >
      {(data.notifications || []).map((notify) => {
        return (
          <MenuItem key={notify._id} className="flex !justify-between">
            {/* {generateNotificationMessage(notify)} */}
            <NotificationItem notify={notify} onClick={handleMenuClose} />
            {!notify?.seen && (
              <Circle className="bg-primary text-primary ml-1 !h-2 !w-2" />
            )}{" "}
            {/* {notify.like && <p>{notify?.author?.fullName} liked your post</p>}
            {notify.comment && (
              <p>{notify?.author?.fullName} commented on your post</p>
            )}
            {!notify?.seen && (
              <Circle fontSize="10px" className="bg-primary text-primary" />
            )} */}
          </MenuItem>
        );
      })}
    </Menu>
  );

  const handleNotificationClick = (event) => {
    setAnchorEl(event.target);
  };

  return (
    <>
      <IconButton size="medium" onClick={handleNotificationClick}>
        <Badge badgeContent={newNotificationCount || undefined} color="error">
          <Notifications />
        </Badge>
      </IconButton>
      {renderNotificationsMenu}
    </>
  );
};
export default NotificationsPanel;
