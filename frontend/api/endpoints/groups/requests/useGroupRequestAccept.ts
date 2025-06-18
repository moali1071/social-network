import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface GroupRequestAcceptBody {
	requestId: number;
	userId: number;
}

export function useGroupRequestAccept(options?: MutationOptions<void, GroupRequestAcceptBody>) {
	const client = useAxios();
	const mutationKey = ["group", "request", "accept"];

	const mutationFn = async (body: GroupRequestAcceptBody) => {
		const response = await client.post(`/groups/requests/${body.requestId}/accept`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
