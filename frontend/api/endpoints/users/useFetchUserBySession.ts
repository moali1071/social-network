import { IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Response {
  user: Pick<IUser, "id">;
}

export function useFetchUserBySession(options?: QueryOptions<Response>) {
  const client = useAxios();
  const queryKey = ["user", "session"];

  const request = async (): Promise<Response> => {
    const response = await client.get("/users/by-session");

    return response.data;
  };

  return useQuery({
    queryFn: request,
    queryKey,
    ...options,
  });
}
