import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useDispatch } from "react-redux";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
import Button from "../Button";
import { useUploadGroupBannerMutation } from "@/services/groupApi";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const GroupBannerUploader = ({ className, groupId }) => {
  const [uploadPhoto, { isLoading }] = useUploadGroupBannerMutation();
  const dispatch = useDispatch();

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles?.[0];
      if (!file || !groupId) return;

      if (file.size > MAX_FILE_SIZE) {
        dispatch(
          openSnackbar({
            type: "error",
            message: "File upload quá lớn, vui lòng đảm bảo file < 5MB",
          }),
        );
        return;
      }

      const formData = new FormData();
      formData.append("isCover", "true");
      formData.append("image", file);

      try {
        // Server error: limit memory of file
        await uploadPhoto({ groupId, formData }).unwrap();

        dispatch(
          openSnackbar({
            type: "success",
            message: "Upload banner thành công",
          }),
        );
      } catch (err) {
        dispatch(
          openSnackbar({
            type: "error",
            message:
              err?.status === 413
                ? "Server đang giới hạn dung lượng upload thấp hơn 5MB"
                : err?.data?.message || "Upload banner thất bại",
          }),
        );
      }
    },
    [uploadPhoto, groupId, dispatch],
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    onDropRejected: () => {
      dispatch(
        openSnackbar({
          type: "error",
          message: "Chỉ hỗ trợ ảnh JPG/PNG và dung lượng < 5MB",
        }),
      );
    },
    multiple: false,
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
    },
  });

  return (
    <div className={className}>
      <div {...getRootProps()}>
        <input {...getInputProps()} />

        <Button variant="contained" size="small" isLoading={isLoading}>
          Upload New Banner
        </Button>
      </div>
    </div>
  );
};

export default GroupBannerUploader;
