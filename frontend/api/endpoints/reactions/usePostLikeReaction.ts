import { useAxios } from "@/api/hooks/useAxios";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";

interface Params {
	postId: number;
	userId: number;
}

export function usePostLikeReaction(options?: UseMutationOptions<unknown, Error, Params>) {
	const client = useAxios();
	const mutationKey = ["reaction", "post", "like"];

	const mutationFn = async ({ postId, userId }: Params) => {
		const response = await client.post(`/reactions/by-post/${postId}/like`, { userId });
		return response?.data;
	};

	return useMutation<unknown, Error, Params>({
		mutationFn,
		mutationKey,
		...options,
	});
}
