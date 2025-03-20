import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	currentUserId: number;
}

interface UnfollowBody {
	userId: number;
}

export function useFollow(params: Params, options?: MutationOptions<void, UnfollowBody>) {
	const client = useAxios();
	const mutationKey = ["follows", "follow", params.currentUserId];

	const mutationFn = async (body: UnfollowBody) => {
		const response = await client.post(`/users/${params.currentUserId}/follow-request`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
