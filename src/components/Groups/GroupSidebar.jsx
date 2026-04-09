import { useDetectLayout } from "@/hooks";
import { toggleDrawer } from "@/redux/slice/settingSlice";
import styled from "@emotion/styled";
import {
  ExploreOutlined,
  GroupAddOutlined,
  GroupOutlined,
} from "@mui/icons-material";
import { Drawer, List } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Button from "../Button";
import GroupCreation from "./GroupCreation";

const ListStyled = styled(List)`
  padding: 16px;
  border-radius: 12px;
  gap: 4px;
`;

const SidebarContent = () => {
  return (
    <div className="flex w-64 flex-col gap-2">
      <ListStyled className="card flex flex-col">
        <Link to="explore" className="flex items-center gap-1">
          <ExploreOutlined fontSize="small" />
          Explore
        </Link>
        <Link to="my-groups" className="flex items-center gap-1">
          <GroupOutlined fontSize="small" />
          My Groups
        </Link>
      </ListStyled>
      <GroupCreation />
    </div>
  );
};

const GroupSidebar = () => {
  const { isMinimizeLayout } = useDetectLayout();
  const isShowDrawer = useSelector((store) => store.settings.isShowDrawer);
  const dispatch = useDispatch();

  return (
    <>
      {isMinimizeLayout ? (
        <Drawer
          open={isShowDrawer}
          onClose={() => dispatch(toggleDrawer())}
          classes={{ paper: "p-4 flex flex-col gap-4 !bg-primary-main" }}
        >
          <div>
            <Link to="/">
              <img
                src="/public/logo-white.png"
                className="h-12 w-24 object-contain"
              />
            </Link>
          </div>
          <SidebarContent />
        </Drawer>
      ) : (
        <SidebarContent />
      )}
    </>
  );
};
export default GroupSidebar;
