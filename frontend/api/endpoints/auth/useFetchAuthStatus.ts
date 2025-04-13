import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Response {
  isAuthenticated: boolean;
}

export function useFetchAuthStatus(options?: QueryOptions<Response>) {
  const client = useAxios();
  const queryKey = ["auth", "check"];

  const request = async (): Promise<Response> => {
    const response = await client.get("/auth/check");

    return response.data;
  };

  return useQuery({
    queryFn: request,
    queryKey,
    ...options,
  });
}
