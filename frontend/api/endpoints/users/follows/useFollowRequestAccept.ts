import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	id: number;
}

interface FollowRequestAcceptBody {
	userId: number;
}

export function useFollowRequestAccept(params: Params, options?: MutationOptions<void, FollowRequestAcceptBody>) {
	const client = useAxios();
	const mutationKey = ["follows", "follow", "accept", params.id];

	const mutationFn = async (body: FollowRequestAcceptBody) => {
		const response = await client.put(`/users/${params.id}/follow-request-accept`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
