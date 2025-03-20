import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	currentUserId: number;
}

interface UnfollowBody {
	userId: number;
}

export function useUnfollow(params: Params, options?: MutationOptions<void, UnfollowBody>) {
	const client = useAxios();
	const mutationKey = ["follows", "unfollow", params.currentUserId];

	const mutationFn = async (body: UnfollowBody) => {
		const response = await client.delete(`/users/${params.currentUserId}/unfollow`, { data: body });

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
