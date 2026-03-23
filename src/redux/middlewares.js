import { rootApi } from "@/services/rootApi";
import { logout } from "./slice/authSlice";
import { persistor } from "./store";

export const logOutMiddleware = (store) => {
  return (next) => {
    return (action) => {
      if (action.type === logout.type) {
        store.dispatch(rootApi.util.resetApiState());
        persistor.purge();
      }
      return next(action);
    };
  };
};
