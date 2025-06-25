import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface FollowRequestRejectBody {
	id: number;
	userId: number;
}

export function useFollowRequestReject(options?: MutationOptions<void, FollowRequestRejectBody>) {
	const client = useAxios();
	const mutationKey = ["follows", "follow", "reject"];

	const mutationFn = async (body: FollowRequestRejectBody) => {
		const response = await client.put(`/users/${body.id}/follow-request-reject`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
