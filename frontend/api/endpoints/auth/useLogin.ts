import { MutationOptions } from "@/api/types";
import { useClient } from "@/api/hooks/useClient";
import { useMutation } from "@tanstack/react-query";

export interface LoginBody {
	identifier: string;
	password: string;
}

interface LoginResponse {
	sessionId: string;
}

export const useLogin = (options?: MutationOptions<LoginResponse, LoginBody>) => {
	const client = useClient();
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
};
