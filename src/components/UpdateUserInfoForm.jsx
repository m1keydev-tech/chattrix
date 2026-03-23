import { useForm } from "react-hook-form";
import Button from "./Button";
import FormField from "./FormField";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import TextInput from "./FormInput/TextInput";
import TextAreaInput from "./FormInput/TextAreaInput";
import { useUpdateUserProfileMutation } from "@/services/userApi";
import { useUserInfo } from "@/hooks";
import { useDispatch } from "react-redux";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
const UpdateUserInfoForm = () => {
  const dispatch = useDispatch();
  const [updateUserProfile, { isLoading }] = useUpdateUserProfileMutation();
  const { fullName, about } = useUserInfo();
  const formSchema = yup.object({
    about: yup.string(),
    fullName: yup.string().required("FullName is required"),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    // getValues,
  } = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      fullName,
      about,
    },
  });

  async function onSubmit(formValues) {
    try {
      //   console.log({ formValues });
      await updateUserProfile(formValues).unwrap();
      reset(formValues);
      dispatch(
        openSnackbar({
          type: "success",
          message: "Update User Profile Successfully",
        }),
      );
    } catch (error) {
      dispatch(openSnackbar({ type: "error", message: error?.data?.message }));
    }
  }

  return (
    <>
      <form action="" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-4">
          <FormField
            name="fullName"
            label="Fullname"
            control={control}
            Component={TextInput}
            error={errors["fullName"]}
          />
          <FormField
            name="about"
            label="About"
            control={control}
            type="textarea"
            Component={TextAreaInput}
            error={errors["about"]}
          />
        </div>

        <Button
          variant="contained"
          isLoading={isLoading}
          inputProps={{ disabled: !isDirty, type: "submit" }}
          className="!mt-4"
        >
          Save Changes
        </Button>
      </form>
    </>
  );
};
export default UpdateUserInfoForm;
