import { Suspense } from "react";
import { Outlet } from "react-router-dom";
// Supports weights 100-800
import "@fontsource-variable/jetbrains-mono";
import { Alert, Snackbar } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { closeSnackbar } from "@/redux/slice/snackbarSlice";
import Loading from "@/components/Loading";
import { safeText } from "@/helpers";
import Dialog from "@/components/Dialog";

const RootLayout = () => {
  const { open, type, message } = useSelector((state) => {
    return state.snackbar;
  });

  const dispatch = useDispatch();

  return (
    <>
      <div className="text-dark-900">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
        <Snackbar
          open={open}
          autoHideDuration={3000}
          onClose={() => dispatch(closeSnackbar())}
        >
          <Alert
            // onClose={handleClose}
            severity={type}
            variant="filled"
            sx={{ width: "100%" }}
          >
            {safeText(message, "Có lỗi xảy ra")}
          </Alert>
        </Snackbar>
        <Dialog />
      </div>
    </>
  );
};
export default RootLayout;
