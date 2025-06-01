import { IComment, InfiniteQueryOptions, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	postId: number;
	userId: number;
	limit: number;
	offset: number;
}

interface Comment extends IComment {
	author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	likesCount: number;
	isLiked: boolean;
}

interface CommentsResponse {
	comments: Comment[];
}

interface Response {
	pages: CommentsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchComments({ postId, limit, offset, userId }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["comments", postId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/comments/${postId}/count`);
		return response.data.commentCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`/comments/${postId}`, {
			params: {
				limit: limit || 10,
				offset: pageParam,
				userId: userId || 0,
			},
		});

		return response?.data;
	};

	return useInfiniteQuery({
		queryFn: async ({ pageParam = 0 }) => {
			const data = await request({ pageParam: pageParam as number });
			const totalCount = await fetchTotalCount();
			return { ...data, totalCount };
		},
		queryKey,
		initialPageParam: 0,
		getNextPageParam: (lastPage, allPages) => {
			const { totalCount } = lastPage;
			const nextOffset = allPages.length * (limit || 10);
			return totalCount && nextOffset < totalCount ? nextOffset : undefined;
		},
		enabled: !!userId,
		...options,
	});
}
