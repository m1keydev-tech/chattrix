import { ImageUploader } from "@/components/PostCreation";
import UserAvatar from "@/components/UserAvatar";
import { closeDialog } from "@/redux/slice/dialogSlice";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
import { useCreatePostMutation } from "@/services/postApi";
// import { useCreatePostMutation } from "@/services/rootApi";
import {
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  TextareaAutosize,
} from "@mui/material";
import { useState } from "react";
import { useDispatch } from "react-redux";
[];

const NewPostDialog = ({ userInfo }) => {
  const [createNewPost, { isLoading }] = useCreatePostMutation();

  const dispatch = useDispatch();
  const [content, setContent] = useState();
  const [image, setImage] = useState(null);
  const isValid = !!(content || image);
  const handleCreateNewPost = async () => {
    try {
      const formData = new FormData();
      formData.append("content", content);
      formData.append("image", image);

      await createNewPost(formData).unwrap();
      dispatch(closeDialog());
      dispatch(
        openSnackbar({
          type: "success",
          message: "Create post successfully",
        }),
      );
    } catch (err) {
      dispatch(openSnackbar({ type: "error", message: err?.data?.message }));
    }
  };

  return (
    <div>
      <DialogContent>
        <div className="flex items-center gap-2">
          <UserAvatar
            isMyAvatar={true}
            name={userInfo.fullName}
            src={userInfo.image}
            className="!h-8 !w-8"
          />
          <p className="font-bold">{userInfo.fullName}</p>
        </div>
        <TextareaAutosize
          minRows={3}
          placeholder="what's on your mind"
          className="mt-4 w-full p-2"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <ImageUploader image={image} setImage={setImage} />
      </DialogContent>
      <DialogActions className="!px-6 !pt-0 !pb-5">
        <Button
          fullWidth
          variant="contained"
          onClick={handleCreateNewPost}
          disabled={!isValid}
        >
          {isLoading && <CircularProgress size={16} className="mr-4" />}
          Post
        </Button>
      </DialogActions>
    </div>
  );
};
export default NewPostDialog;
