import { useGetMyGroupsQuery } from "@/services/groupApi";
import GroupList from "./GroupList";

const MyGroups = () => {
  const { data = {} } = useGetMyGroupsQuery({
    limit: 10,
    offset: 0,
    status: "Active",
  });

  return (
    <>
      <GroupList groups={data.groups} title="My Group" />
    </>
  );
};
export default MyGroups;
