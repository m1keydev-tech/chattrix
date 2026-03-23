import Loading from "@/components/Loading";
import { Suspense } from "react";
import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <>
      <div className="bg-secondary flex h-screen items-center justify-center">
        <div className="h-fit w-[450px] bg-white px-8 py-10">
          <img
            src="/public/logo-black.png"
            alt="logo"
            className="mx-auto mb-6 w-[120px]"
          />
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </>
  );
};
export default AuthLayout;
