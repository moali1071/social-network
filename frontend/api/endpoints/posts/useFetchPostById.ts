import { IPost, IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	postId: number;
	userId: number;
}

interface Post extends IPost {
	isLiked: boolean;
	likeCount: number;
	commentCount: number;
	author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
}

interface Response {
	post: Post;
}

export function useFetchPostById({ postId, userId }: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["post", postId];

	const queryFn = async () => {
		const response = await client.get(`/posts/${postId}`, {
			params: {
				user: userId,
			},
		});

		return response?.data;
	};

	return useQuery({
		queryFn,
		queryKey,
		...options,
	});
}
