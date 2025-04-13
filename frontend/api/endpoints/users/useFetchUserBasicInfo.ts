import { IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
  id: number;
  extraQueryKey?: string;
}

interface Response {
  user: IUser;
}

export function useFetchUserBasicInfo(
  params: Params,
  options?: QueryOptions<Response>,
) {
  const client = useAxios();
  const queryKey = ["user", "basic-info", params.id, params.extraQueryKey];

  const request = async (): Promise<Response> => {
    const response = await client.get(`/users/${params.id}/basic-info`);

    return response.data;
  };

  return useQuery({
    queryFn: request,
    queryKey,
    ...options,
  });
}
