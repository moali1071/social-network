import { IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
  nickname: string;
}

interface Response {
  user: IUser;
}

export function useFetchUserByNickname(
  params: Params,
  options?: QueryOptions<Response>,
) {
  const client = useAxios();
  const queryKey = ["user", "nickname"];

  const request = async (): Promise<Response> => {
    const response = await client.get(`/users/${params.nickname}`);

    return response.data;
  };

  return useQuery({
    queryFn: request,
    queryKey,
    ...options,
  });
}
