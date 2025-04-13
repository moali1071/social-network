import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

export interface LoginBody {
  identifier: string;
  password: string;
}

interface LoginResponse {
  sessionId: string;
}

export function useLogin(options?: MutationOptions<LoginResponse, LoginBody>) {
  const client = useAxios();
  const mutationKey = ["login"];

  const mutationFn = async (body: LoginBody) => {
    const response = await client.post("/auth/login", body);

    return response?.data;
  };

  return useMutation({
    mutationFn,
    mutationKey,
    ...options,
  });
}
