import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Dialog from "./components/Dialog";
import Loading from "./components/Loading";
import { RouterProvider } from "react-router-dom";
import { PersistGate } from "redux-persist/integration/react";
import { ThemeProvider } from "@mui/material";
import theme from "@configs/muiConfig.js";
import { Provider } from "react-redux";
import { persistor, store } from "@redux/store";
import router from "./routes";
import VideoCallProvider from "./context/VideoCallProvider";

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={<Loading />} persistor={persistor}>
      <StrictMode>
        <ThemeProvider theme={theme}>
          <VideoCallProvider>
            <RouterProvider router={router}></RouterProvider>
            <Dialog />
          </VideoCallProvider>
        </ThemeProvider>
      </StrictMode>
    </PersistGate>
  </Provider>,
);
