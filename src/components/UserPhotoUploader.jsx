import Button from "./Button";
import { useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import {
  useResetPhotoMutation,
  useUploadPhotoMutation,
} from "@/services/userApi";
import { useDispatch } from "react-redux";
import { openSnackbar } from "@/redux/slice/snackbarSlice";

const UserPhotoUploader = ({
  title,
  footNote,
  currentImageSrc,
  isCover = false,
}) => {
  const [uploadPhoto, { isLoading, isError, error }] = useUploadPhotoMutation();
  const [resetPhoto, { isLoading: isDeleting }] = useResetPhotoMutation();
  const dispatch = useDispatch();

  const onDrop = useCallback(
    (acceptedFiles) => {
      const formData = new FormData();
      formData.append("isCover", isCover);
      formData.append("image", acceptedFiles[0]);
      uploadPhoto({ formData });
    },
    [uploadPhoto, isCover],
  );

  useEffect(() => {
    if (isError) {
      console.log(error);
      dispatch(
        openSnackbar({
          type: "error",
          message: "File upload quá lớn, vui lòng đảm bảo file < 5MB",
        }),
      );
    }
  }, [isError, error, dispatch]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxFiles: 1,
    accept: ".jpg, .jpeg, .png",
  });

  const onReset = async () => {
    try {
      await resetPhoto(isCover);
    } catch (err) {
      dispatch(
        openSnackbar({ type: "error", message: "Không có ảnh để reset" }),
      );
      console.log(err);
    }
  };

  return (
    <div>
      <h3 className="text-md mb-3 font-medium">{title}</h3>
      <div className="flex items-center gap-4">
        <img
          src={currentImageSrc ?? "https://placehold.co/100x100"}
          alt="Avatar"
          className="h-24 w-24 rounded object-contain"
        />
        <div>
          <div>
            <div {...getRootProps({})}>
              <input {...getInputProps()} />
              {isDragActive ? (
                <Button variant="contained" size="small">
                  Drop the image here ...
                </Button>
              ) : (
                <Button variant="contained" size="small" isLoading={isLoading}>
                  Upload New Photo
                </Button>
              )}
            </div>
          </div>

          <Button size="small" onClick={onReset} isLoading={isDeleting}>
            Reset
          </Button>
          <p className="text-dark-100 mt-4 text-sm">{footNote}</p>
        </div>
      </div>
    </div>
  );
};
export default UserPhotoUploader;
