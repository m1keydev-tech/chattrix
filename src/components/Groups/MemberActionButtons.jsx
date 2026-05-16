import { openDialog } from "@/redux/slice/dialogSlice";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
import {
  useRemoveMemberMutation,
  useUpdateMembersMutation,
} from "@/services/groupApi";
import { MoreVert, Person, PersonRemove } from "@mui/icons-material";
import {
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useDispatch } from "react-redux";

const ROLES = {
  Member: {
    value: "Member",
    label: "Member",
    color: "text-gray-600",
  },
  Moderator: {
    value: "Moderator",
    label: "Moderator",
    color: "text-green-600",
  },
  Admin: {
    value: "Admin",
    label: "Admin",
    color: "text-blue-600",
  },
  Owner: {
    value: "Owner",
    label: "Owner",
    color: "text-purple-600",
  },
};

const MemberActionButtons = ({
  groupId,
  targetUserId,
  currentUserRole,
  targetUserRole,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [roleMenuEl, setRoleMenuEl] = useState(null);
  const [updateMemberRole] = useUpdateMembersMutation();
  const [removeMember] = useRemoveMemberMutation();
  const dispatch = useDispatch();
  const handleMenuClose = () => {
    setAnchorEl(true);
    setRoleMenuEl(null);
  };

  const handleMenuClick = (e) => {
    setAnchorEl(e.currentTarget);
  };

  //   Role list Owner - Admin - mod - Member

  const canChangeRole = () => {
    if (currentUserRole === "Owner") {
      return targetUserRole !== "Owner";
    }

    if (currentUserRole === "Admin") {
      return ["Member", "Moderator"].includes(targetUserRole);
    }

    return false;
  };

  const canRemoveMember = () => {
    if (currentUserRole === "Owner") {
      return targetUserRole !== "Owner";
    }

    return false;
  };

  if (!canRemoveMember() && !canChangeRole()) {
    return null;
  }

  const getAvailableRoles = () => {
    if (currentUserRole === "Owner") {
      return Object.values(ROLES).filter((r) => r.value !== "Owner");
    }

    if (currentUserRole === "Admin") {
      return Object.values(ROLES).filter((r) =>
        ["Member", "Moderator"].includes(r.value),
      );
    }

    return [];
  };

  const handleRoleMenuOpen = (e) => {
    e.stopPropagation();
    setRoleMenuEl(e.currentTarget);
  };

  const handleRoleChange = async (newRole) => {
    try {
      await updateMemberRole({ groupId, userId: targetUserId, role: newRole });
      dispatch(
        openSnackbar({
          message: "User updated role  updated Success",
        }),
      );
    } catch (err) {
      dispatch(
        openSnackbar({
          type: "error",
          message: err?.data?.message || "Failed to update role",
        }),
      );
    }
  };

  const handleRemoveMember = () => {
    dispatch(
      openDialog({
        title: "Remove Member",
        contentType: "CONFIRM_DIALOG",
        additionalData: {
          message: `Are you sure want to remove this user from group?`,
          onConfirm: async () => {
            try {
              await removeMember({ groupId, userId: targetUserId });
              dispatch(
                openSnackbar({
                  message: "User has been removed from the group r",
                }),
              );
            } catch (err) {
              dispatch(
                openSnackbar({
                  type: "error",
                  message: err?.data?.message || "Failed to remove member",
                }),
              );
            }
          },
        },
      }),
    );
  };

  return (
    <>
      <IconButton size="small" onClick={handleMenuClick}>
        <MoreVert fontSize="small" />
      </IconButton>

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
      >
        {canChangeRole && (
          <MenuItem onClick={handleRoleMenuOpen}>
            <ListItemIcon>
              <Person fontSize="small" />
            </ListItemIcon>
            <ListItemText>Change role</ListItemText>
          </MenuItem>
        )}
        {canRemoveMember && (
          <MenuItem onClick={handleRemoveMember}>
            <ListItemIcon>
              <PersonRemove fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Remove from group</ListItemText>
          </MenuItem>
        )}
      </Menu>

      <Menu
        anchorEl={roleMenuEl}
        open={Boolean(roleMenuEl)}
        onClose={() => setRoleMenuEl(null)}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <MenuItem>
          <Typography>Current: {targetUserRole}</Typography>
        </MenuItem>
        {getAvailableRoles()
          .filter((role) => role.value !== targetUserRole)
          .map((role) => (
            <MenuItem
              key={role.value}
              onClick={() => handleRoleChange(role.value)}
            >
              <ListItemText>
                <p className={role.color}>{role.label}</p>
              </ListItemText>
            </MenuItem>
          ))}
      </Menu>
    </>
  );
};
export default MemberActionButtons;
