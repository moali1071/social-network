import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
  id: number;
  userId: number;
}

interface Response {
  isPendingRequest: boolean;
}

export function useFetchIsPendingFollowRequest(
  params: Params,
  options?: QueryOptions<Response>,
) {
  const client = useAxios();
  const queryKey = [
    "follows",
    "is-pending-follow-request",
    params.id,
    params.userId,
  ];

  const request = async (): Promise<Response> => {
    const response = await client.get(
      `/users/${params.id}/is-pending-request`,
      {
        params: {
          userId: params.userId,
        },
      },
    );

    return response.data;
  };

  return useQuery({
    queryFn: request,
    queryKey,
    ...options,
  });
}
