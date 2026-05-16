import FormField from "@/components/FormField";
import TextInput from "@/components/FormInput/TextInput";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
import { useRegisterMutation } from "@/services/rootApi";
import { Alert, Button, CircularProgress } from "@mui/material";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { safeText } from "@/helpers";

const RegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [register, { data, error, isLoading, isError, isSuccess }] =
    useRegisterMutation();

  const formSchema = yup.object().shape({
    fullName: yup.string().required(),
    email: yup
      .string()
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Email is not valid",
      )
      .required(),
    password: yup.string().required(),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
    },
  });

  const onSubmit = (formData) => {
    register(formData);
    console.log(formData);
  };

  useEffect(() => {
    if (isSuccess && data?.message) {
      dispatch(openSnackbar({ message: data.message }));
      navigate("/login");
    }
  }, [isSuccess, data, navigate, dispatch]);

  return (
    <>
      <p className="mb-5 text-center text-lg font-bold">Register</p>
      <form
        action=""
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <FormField
          name="fullName"
          label="Full Name"
          control={control}
          Component={TextInput}
          error={errors["fullName"]}
        />
        <FormField
          name="email"
          label="Email"
          control={control}
          Component={TextInput}
          error={errors["email"]}
        />
        <FormField
          name="password"
          label="Password"
          control={control}
          type="password"
          Component={TextInput}
          error={errors["password"]}
        />
        {isError && (
          <Alert severity="error">
            {safeText(error?.data?.message, "Register failed")}
          </Alert>
        )}
        <Button variant="contained" type="submit">
          {isLoading && <CircularProgress size={16} className="mr-4" />}
          Sign up
        </Button>
      </form>
      <p className="mt-4">
        Already have an account?<Link to="/login">Sign in instead</Link>
      </p>
    </>
  );
};
export default RegisterPage;
