import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

export interface RegisterBody {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  nickname?: string;
  email: string;
  password: string;
  profilePicture?: string;
  bio?: string;
}

export function useRegister(options?: MutationOptions<void, RegisterBody>) {
  const client = useAxios();
  const mutationKey = ["register"];

  const mutationFn = async (body: RegisterBody) => {
    const response = await client.post("/auth/register", body);

    return response?.data;
  };

  return useMutation({
    mutationFn,
    mutationKey,
    ...options,
  });
}
