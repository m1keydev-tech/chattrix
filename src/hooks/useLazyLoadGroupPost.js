import { useGetPostsByGroupIDQuery } from "@/services/groupPostApi";
import { useCallback, useEffect, useState } from "react";
import { useInfiniteScroll } from ".";

export const useLazyLoadGroupPosts = ({ groupId }) => {
  const [offset, setOffset] = useState(0);
  const limit = 10;
  const [hasMore, setHasMore] = useState(true);

  const {
    data = { ids: [], entities: [] },
    isFetching,
    refetch,
  } = useGetPostsByGroupIDQuery(
    { limit, offset, groupId: groupId },
    { skip: !groupId },
  );

  console.log("useLazyLoadGroupPosts data:", data);

  const posts = (data.ids || []).map((id) => data.entities[id]);
  useEffect(() => {
    if (!isFetching && data && hasMore) {
      if (data.ids.length === data.meta.total) {
        setHasMore(false);
      }
    }
  }, [data, isFetching, hasMore]);

  const loadMore = useCallback(() => {
    setOffset((offset) => {
      return offset + limit;
    });
    refetch();
  }, []);

  useInfiniteScroll({
    hasMore,
    loadMore,
    isFetching,
    offset,
  });

  return { hasMore, loadMore, isFetching, posts };
};
