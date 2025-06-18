import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface GroupRequestRejectBody {
	requestId: number;
	userId: number;
}

export function useGroupRequestReject(options?: MutationOptions<void, GroupRequestRejectBody>) {
	const client = useAxios();
	const mutationKey = ["group", "request", "reject"];

	const mutationFn = async (body: GroupRequestRejectBody) => {
		const response = await client.post(`/groups/requests/${body.requestId}/reject`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
