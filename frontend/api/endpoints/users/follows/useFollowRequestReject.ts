import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	id: number;
}

interface FollowRequestRejectBody {
	userId: number;
}

export function useFollowRequestReject(params: Params, options?: MutationOptions<void, FollowRequestRejectBody>) {
	const client = useAxios();
	const mutationKey = ["follows", "follow", "reject", params.id];

	const mutationFn = async (body: FollowRequestRejectBody) => {
		const response = await client.put(`/users/${params.id}/follow-request-reject`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
