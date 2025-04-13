import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
  id: number;
  search?: string;
}

interface Response {
  followersCount: number;
}

export function useFetchFollowersCount(
  params: Params,
  options?: QueryOptions<Response>,
) {
  const client = useAxios();
  const queryKey = ["follows", "followers", "count", params.id];

  const request = async (): Promise<Response> => {
    const response = await client.get(`/users/${params.id}/followers/count`, {
      params: {
        search: params.search,
      },
    });

    return response.data;
  };

  return useQuery({
    queryFn: request,
    queryKey,
    ...options,
  });
}
