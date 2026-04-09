import { useUserInfo } from "@/hooks";
import { openDialog } from "@/redux/slice/dialogSlice";
import { Chip, Stack } from "@mui/material";
import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useDispatch } from "react-redux";
import Button from "../Button";
import { GroupAddOutlined } from "@mui/icons-material";

export const ImageUploader = ({ image, setImage }) => {
  // const [image, setImage] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    console.log(acceptedFiles);
    setImage(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxFiles: 1,
    accept: ".jpg, .jpeg, .png",
  });

  return (
    <div>
      <div
        {...getRootProps({
          className:
            "border rounded py-4 px-6 text-center bg-slate-100 cursor-pointer h-20 flex items-center justify-center",
        })}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <p>Drop the files here ...</p>
        ) : (
          <p>Drag 'n' drop some files here, or click to select files</p>
        )}
      </div>
      {image?.name && (
        <Stack className="mt-2">
          <Chip
            label={image?.name}
            onDelete={() => setImage(null)}
            className="font-bold"
          />
        </Stack>
      )}
    </div>
  );
};

const GroupCreation = () => {
  const dispatch = useDispatch();
  const { userInfo } = useUserInfo();
  return (
    <>
      <Button
        variant="contained"
        color="primary"
        fullWidth
        icon={<GroupAddOutlined />}
        size="small"
        onClick={() =>
          dispatch(
            openDialog({
              title: "Create Group",
              contentType: "NEW_GROUP_DIALOG",
              additionalData: userInfo,
            }),
          )
        }
      >
        Create New Group
      </Button>
    </>
  );
};
export default GroupCreation;
