import { MutationOptions } from "@/api/types";
import { useClient } from "@/api/hooks/useClient";
import { useMutation } from "@tanstack/react-query";

interface LogoutBody {
	sessionId: string;
}

export const useLogout = (options?: MutationOptions<void, LogoutBody>) => {
	const client = useClient();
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
};
