import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	groupId: number;
}

interface RequestsJoinBody {
	senderId: number;
}

export function useGroupRequestToJoin(params: Params, options?: MutationOptions<void, RequestsJoinBody>) {
	const client = useAxios();
	const mutationKey = ["group", "requests", "to-join"];

	const mutationFn = async (body: RequestsJoinBody) => {
		const response = await client.post(`/groups/${params.groupId}/requests`, body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
