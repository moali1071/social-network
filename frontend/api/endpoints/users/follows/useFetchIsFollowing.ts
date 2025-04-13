import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
  id: number;
  userId: number;
}

interface Response {
  isFollowing: boolean;
}

export function useFetchIsFollowing(
  params: Params,
  options?: QueryOptions<Response>,
) {
  const client = useAxios();
  const queryKey = ["follows", "is-following", params.id, params.userId];

  const request = async (): Promise<Response> => {
    const response = await client.get(`/users/${params.id}/is-following`, {
      params: {
        userId: params.userId,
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
