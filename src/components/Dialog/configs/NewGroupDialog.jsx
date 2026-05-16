import * as yup from "yup";
import TextInput from "@/components/FormInput/TextInput";
// import { ImageUploader } from "@/components/PostCreation";
import { useCreateGroupMutation } from "@/services/groupApi";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  TextareaAutosize,
} from "@mui/material";
import { useForm } from "react-hook-form";
import FormField from "@/components/FormField";
import { closeDialog } from "@/redux/slice/dialogSlice";
import { useDispatch } from "react-redux";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
import { useNavigate } from "react-router-dom";

const NewGroupDialog = () => {
  const TextArea = (props) => {
    return (
      <TextareaAutosize
        minRows={3}
        className="w-full rounded border border-gray-400 p-2"
        {...props}
      />
    );
  };

  const [createGroup, { isLoading }] = useCreateGroupMutation();
  const dispatch = useDispatch();

  const navigate = useNavigate();

  const formSchema = yup.object({
    name: yup
      .string()
      .max(50, "name must be less than 50 characters")
      .required("name is required"),
    description: yup.string().required("description is required"),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = async (formData) => {
    const response = await createGroup(formData);
    console.log(response);
    dispatch(closeDialog());
    dispatch(
      openSnackbar({
        type: "success",
        message: "Create Group successfully",
      }),
    );
    navigate(`/groups/${response.data._id}`);
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className="flex flex-col gap-4">
          <FormField
            name="name"
            label="Group Name"
            control={control}
            Component={TextInput}
            error={errors["name"]}
          />
          <FormField
            name="description"
            label="Description  "
            control={control}
            Component={TextArea}
            error={errors["description"]}
          />
          {/* <ImageUploader image={image} setImage={setImage} /> */}
        </DialogContent>
        <DialogActions className="!px-6 !pt-0 !pb-5">
          <Button fullWidth variant="contained" type="submit">
            {isLoading && <CircularProgress size={16} className="mr-4" />}
            Create Group
          </Button>
        </DialogActions>
      </form>
    </div>
  );
};
export default NewGroupDialog;
