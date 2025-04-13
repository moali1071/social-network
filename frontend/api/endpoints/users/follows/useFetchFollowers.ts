import { InfiniteQueryOptions, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
  id: number;
  limit?: number;
  offset?: number;
  search?: string;
}

interface FollowerResponse {
  followers: IUser[];
}

interface Response {
  pages: FollowerResponse[];
  pageParams: number[];
  totalCount: number;
}

export function useFetchFollowers(
  params: Params,
  options?: InfiniteQueryOptions<Response>,
) {
  const client = useAxios();
  const queryKey = ["users", "followers", params.id];

  const fetchTotalCount = async (): Promise<number> => {
    const response = await client.get(`/users/${params.id}/followers/count`, {
      params: {
        search: params.search,
      },
    });
    return response.data.followersCount;
  };

  const request = async ({
    pageParam = 0,
  }: {
    pageParam?: number;
  }): Promise<Response> => {
    const response = await client.get(`/users/${params.id}/followers`, {
      params: {
        limit: params.limit || 10,
        offset: pageParam,
        search: params.search,
      },
    });

    return response.data;
  };

  return useInfiniteQuery({
    queryFn: async ({ pageParam = 0 }) => {
      const data = await request({ pageParam: pageParam as number });
      const totalCount = await fetchTotalCount();
      return { ...data, totalCount };
    },
    queryKey,
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const { totalCount } = lastPage;
      const nextOffset = allPages.length * (params.limit || 10);
      return totalCount && nextOffset < totalCount ? nextOffset : undefined;
    },
    ...options,
  });
}
