import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface CommentLikeBody {
	commentId: number;
	userId: number;
}

export function useCommentLikeReaction(options?: MutationOptions<void, CommentLikeBody>) {
	const client = useAxios();
	const mutationKey = ["reaction", "comment", "like"];

	const mutationFn = async ({ commentId, userId }: CommentLikeBody) => {
		const response = await client.post(`/reactions/by-comment/${commentId}/like`, { userId });
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
