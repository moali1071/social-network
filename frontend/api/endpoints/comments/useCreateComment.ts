import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface CreateCommentBody {
	postId: number;
	content: string;
	userId: number;
	attachments?: string;
}

export function useCreateComment(options?: MutationOptions<void, CreateCommentBody>) {
	const client = useAxios();
	const mutationKey = ["post", "comment"];

	const mutationFn = async (body: CreateCommentBody) => {
		const response = await client.post(`/comments/${body.postId}`, body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
