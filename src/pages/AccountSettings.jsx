import UpdateUserInfoForm from "@/components/UpdateUserInfoForm";
import UserPhotoUploader from "@/components/UserPhotoUploader";
import { useUserInfo } from "@/hooks";
const AccountSettings = () => {
  const { image, coverImage } = useUserInfo();

  return (
    <>
      <div className="container flex-col">
        <p className="text-xl font-bold">Account Settings</p>
        {/* <FriendRequest /> */}
        <div className="card p-0">
          <p className="p-6 text-lg font-semibold">Profile Details</p>
          {/* Avatar && Cover */}
          <div className="border-dark-800 border-b p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <UserPhotoUploader
                title="Avatar"
                footNote="Allowed JPG and PNG"
                currentImageSrc={image}
              />
              <UserPhotoUploader
                title="Cover Image"
                footNote="Allowed JPG and PNG"
                currentImageSrc={coverImage}
                isCover={true}
              />
            </div>
          </div>
          {/* Profile Update */}
          <div className="p-6 sm:w-1/2">
            <UpdateUserInfoForm />
          </div>
        </div>
      </div>
    </>
  );
};
export default AccountSettings;
