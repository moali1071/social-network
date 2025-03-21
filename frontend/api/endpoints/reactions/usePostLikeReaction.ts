import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface PostLikeBody {
	postId: number;
	userId: number;
}

export function usePostLikeReaction(options?: MutationOptions<void, PostLikeBody>) {
	const client = useAxios();
	const mutationKey = ["reaction", "post", "like"];

	const mutationFn = async ({ postId, userId }: PostLikeBody) => {
		const response = await client.post(`/reactions/by-post/${postId}/like`, { userId });
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
