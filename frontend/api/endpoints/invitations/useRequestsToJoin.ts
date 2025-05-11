import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface RequestsJoinBody {
	userId: number;
	receiverId: number;
	groupId: number;
}

export function useRequestsToJoin(options?: MutationOptions<void, RequestsJoinBody>) {
	const client = useAxios();
	const mutationKey = ["requests", "to-join"];

	const mutationFn = async (body: RequestsJoinBody) => {
		const response = await client.post("/requests/user", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
