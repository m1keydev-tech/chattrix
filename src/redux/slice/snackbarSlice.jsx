import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  open: false,
  message: "",
  type: "success",
};

const normalizeMessage = (message) => {
  if (!message) return "Có lỗi xảy ra, vui lòng thử lại";

  if (typeof message === "string") return message;

  if (message?.error) return String(message.error);

  if (message?.message) return String(message.message);

  return "Có lỗi xảy ra, vui lòng thử lại";
};

export const snackbarSlice = createSlice({
  name: "snackbar",
  initialState,
  reducers: {
    openSnackbar: (state, action) => {
      state.open = true;
      state.message = normalizeMessage(action.payload?.message);
      state.type = action.payload?.type || "success";
    },

    closeSnackbar: () => {
      return initialState;
    },
  },
});

export const { openSnackbar, closeSnackbar } = snackbarSlice.actions;
export default snackbarSlice.reducer;
