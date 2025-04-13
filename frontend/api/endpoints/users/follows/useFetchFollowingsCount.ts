import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
  id: number;
  search?: string;
}

interface Response {
  followingsCount: number;
}

export function useFetchFollowingsCount(
  params: Params,
  options?: QueryOptions<Response>,
) {
  const client = useAxios();
  const queryKey = ["follows", "followings", "count", params.id];

  const request = async (): Promise<Response> => {
    const response = await client.get(`/users/${params.id}/followings/count`, {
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
