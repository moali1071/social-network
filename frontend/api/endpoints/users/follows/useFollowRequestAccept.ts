import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface FollowRequestAcceptBody {
	id: number;
	userId: number;
}

export function useFollowRequestAccept(options?: MutationOptions<void, FollowRequestAcceptBody>) {
	const client = useAxios();
	const mutationKey = ["follows", "follow", "accept"];

	const mutationFn = async (body: FollowRequestAcceptBody) => {
		const response = await client.put(`/users/${body.id}/follow-request-accept`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
