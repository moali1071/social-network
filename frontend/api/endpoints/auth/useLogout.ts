import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface LogoutBody {
  sessionId: string;
}

export function useLogout(options?: MutationOptions<void, LogoutBody>) {
  const client = useAxios();
  const mutationKey = ["logout"];

  const mutationFn = async (body: LogoutBody) => {
    const response = await client.post("/auth/logout", body);

    return response?.data;
  };

  return useMutation({
    mutationFn,
    mutationKey,
    ...options,
  });
}
