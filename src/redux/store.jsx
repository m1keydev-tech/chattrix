import { combineReducers, configureStore } from "@reduxjs/toolkit";

import authReducer from "@redux/slice/authSlice";
import snackbarReducer from "@redux/slice/snackbarSlice";
import settingReducer from "@redux/slice/settingSlice";
import dialogReducer from "@redux/slice/dialogSlice";
import { rootApi } from "@/services/rootApi";

import storage from "redux-persist/lib/storage"; //  localStorage
import persistReducer from "redux-persist/es/persistReducer";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import persistStore from "redux-persist/es/persistStore";
import { logOutMiddleware } from "./middlewares";
import { setupListeners } from "@reduxjs/toolkit/query";

const persistConfig = {
  key: "root",
  storage: storage,
  version: 1,
  blacklist: [
    rootApi.reducerPath,
    // dialogReducer.reducerPath,
    // settingReducer.reducerPath,
    "dialog",
    "settings",
  ],
};

const persistedReducer = persistReducer(
  persistConfig,
  combineReducers({
    auth: authReducer,
    snackbar: snackbarReducer,
    settings: settingReducer,
    [rootApi.reducerPath]: rootApi.reducer,
    dialog: dialogReducer,
  }),
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) => {
    return getDefaultMiddleware({
      serializableCheck: {
        ignoreActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(logOutMiddleware, rootApi.middleware);
  },
});

setupListeners(store.dispatch);

export const persistor = persistStore(store);
