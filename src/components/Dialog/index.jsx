import { closeDialog } from "@/redux/slice/dialogSlice";
import { DialogTitle, IconButton, Dialog as MUIDialog } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Close } from "@mui/icons-material";
import NewPostDialog from "./configs/NewPostDialog";
import IncommingCallDialog from "./configs/IncommingCallDialog";
import { Events } from "@/libs/constants";
import { useVideoCallContext } from "@/context/VideoCallProvider";
import NewGroupDialog from "./configs/NewGroupDialog";
import NewGroupPostDialog from "./configs/NewGroupPostDialog";
import ConfirmDialog from "./configs/ConfirmDialog";

const DynamicContent = ({ contentType, additionalData }) => {
  switch (contentType) {
    case "NEW_POST_DIALOG":
      return <NewPostDialog userInfo={additionalData} />;
    case "INCOMING_CALL_DIALOG":
      return <IncommingCallDialog />;
    case "NEW_GROUP_DIALOG":
      return <NewGroupDialog />;
    case "NEW_GROUP_POST_DIALOG":
      return (
        <NewGroupPostDialog
          groupId={additionalData.groupId}
          userInfo={additionalData}
        />
      );
    case "CONFIRM_DIALOG":
      return <ConfirmDialog {...additionalData} />;
    default:
      return <p></p>;
  }
};

const Dialog = () => {
  const dialog = useSelector((state) => state.dialog);
  const { rejectCall } = useVideoCallContext();
  const dispatch = useDispatch();

  const close = () => {
    dispatch(closeDialog());
    if (dialog.closeActionType === Events.CALL_REJECTED) {
      rejectCall();
    }
  };

  return (
    <MUIDialog
      open={dialog.open}
      maxWidth={dialog.maxWidth}
      fullWidth={dialog.fullWidth}
      onClose={close}
    >
      <DialogTitle className="flex items-center justify-between border-b">
        {dialog.title}
        <IconButton onClick={close}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DynamicContent
        contentType={dialog.contentType}
        additionalData={dialog.additionalData}
      />
    </MUIDialog>
  );
};
export default Dialog;
