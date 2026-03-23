import FormField from "@/components/FormField";
import OTPInput from "@/components/FormInput/OTPInput";
import { login } from "@/redux/slice/authSlice";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
import { useVerifyOTPMutation } from "@/services/rootApi";
import { Button, CircularProgress } from "@mui/material";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";

const OTPVerifyPage = () => {
  const { control, handleSubmit } = useForm({
    defaultValues: {
      otp: "",
    },
  });
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [verifyOTP, { data, isError, isLoading, isSuccess, error }] =
    useVerifyOTPMutation();
  const onSubmit = (formData) => {
    verifyOTP({ otp: formData.otp, email: location?.state?.email });
  };

  useEffect(() => {
    if (isError) {
      dispatch(openSnackbar({ type: "error", message: error?.data?.message }));
    }

    if (isSuccess) {
      dispatch(login(data));
      navigate("/");
    }
  }, [isError, isSuccess, navigate, dispatch, data, error]);

  return (
    <>
      <p className="mb-5 text-center text-lg font-bold">
        Two-Step Verification
      </p>
      <form
        action=""
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <FormField
          name="otp"
          label="Type your 6 digit security code"
          control={control}
          Component={OTPInput}
        />

        <Button variant="contained" type="submit">
          {isLoading && <CircularProgress size={16} className="mr-4" />}
          Verify my account
        </Button>
      </form>
      <p className="mt-4">
        Didn't get the code? <Link to="/register">Resend</Link>
      </p>
    </>
  );
};
export default OTPVerifyPage;
