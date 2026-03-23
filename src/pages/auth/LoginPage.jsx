import FormField from "@/components/FormField";
import TextInput from "@/components/FormInput/TextInput";
import { Button, CircularProgress } from "@mui/material";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useLoginMutation } from "@/services/rootApi";
import { openSnackbar } from "@/redux/slice/snackbarSlice";
const LoginPage = () => {
  const [login, { data, error, isError, isLoading, isSuccess }] =
    useLoginMutation();
  const navigate = useNavigate();
  const formSchema = yup.object({
    email: yup
      .string()
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Email is not valid",
      )
      .required("Email is required"),

    password: yup.string().required("Password is required"),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const dispatch = useDispatch();

  const onSubmit = (formData) => {
    // register(formData);
    login(formData);
  };

  useEffect(() => {
    if (isError) {
      console.log(isError);
      dispatch(openSnackbar({ type: "error", message: error?.data?.message }));
    }

    if (isSuccess) {
      dispatch(openSnackbar({ message: data?.message }));
      navigate("/verify-otp", {
        state: {
          email: getValues(`email`),
        },
      });
    }
  }, [isError, error, dispatch, isSuccess, data?.message, navigate, getValues]);

  return (
    <>
      <p className="mb-5 text-center text-lg font-bold">Login</p>
      <form
        action=""
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(onSubmit)}
      >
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

        <Button variant="contained" type="submit">
          {isLoading && <CircularProgress size={16} className="mr-4" />}
          Sign in
        </Button>
      </form>
      <p className="mt-4">
        New on our platform?<Link to="/register">Create an account</Link>
      </p>
    </>
  );
};
export default LoginPage;
