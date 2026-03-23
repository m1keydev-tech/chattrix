import { useDetectLayout, useLogout, useUserInfo } from "@/hooks";
import { toggleDrawer } from "@/redux/slice/settingSlice";
import { Search, Menu as MenuIcon } from "@mui/icons-material";
import {
  AppBar,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Toolbar,
} from "@mui/material";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import NotificationsPanel from "./NotificationsPanel";
import UserAvatar from "./UserAvatar";

const Header = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const userInfo = useUserInfo();
  const { logOut } = useLogout();
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  const dispatch = useDispatch();
  const { isMinimizeLayout } = useDetectLayout();
  const navigate = useNavigate();

  const renderMenu = (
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
      <MenuItem
        onClick={() => {
          navigate(`/users/${userInfo._id}`);
          handleMenuClose();
        }}
      >
        Profile
      </MenuItem>
      <MenuItem onClick={() => logOut()}>Logout</MenuItem>
    </Menu>
  );

  const handleUserProfileClick = (event) => {
    setAnchorEl(event.target);
  };

  return (
    <div>
      <AppBar color="white" position="static" className="">
        <Toolbar className="container justify-between not-last:!min-h-fit">
          {isMinimizeLayout ? (
            <IconButton onClick={() => dispatch(toggleDrawer())}>
              <MenuIcon />
            </IconButton>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/">
                <img
                  src="/public/logo-black.png"
                  className="h-12 w-24 object-contain"
                />
              </Link>

              <div className="flex items-center gap-1">
                <Search />
                <TextField
                  variant="standard"
                  name="search"
                  placeholder="Search..."
                  slotProps={{
                    input: { className: "h-10 px-3 py-2" },
                    htmlInput: { className: "!p-0" },
                  }}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      navigate(
                        `/search/users?q=${encodeURIComponent(searchTerm)}`,
                      );
                    }
                  }}
                  sx={{
                    ".MuiInputBase-root::before": {
                      display: "none",
                    },
                  }}
                />
              </div>
            </div>
          )}

          <div>
            {isMinimizeLayout && (
              <IconButton>
                <Search />
              </IconButton>
            )}
            <NotificationsPanel />
            <IconButton size="medium" onClick={handleUserProfileClick}>
              {/* <AccountCircle /> */}
              {/* <Avatar
                className="!bg-primary-main"
                src={userInfo.image}
              ></Avatar> */}
              <UserAvatar isMyAvatar={true} />
            </IconButton>
          </div>
        </Toolbar>
      </AppBar>
      {renderMenu}
    </div>
  );
};
export default Header;
