import { InfiniteQueryOptions, IPost, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
	authorId: number;
	limit?: number;
	offset?: number;
}

interface Post extends IPost {
	isLiked: boolean;
	likeCount: number;
	commentCount: number;
	author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
}

interface PostsResponse {
	posts: Post[];
}

interface Response {
	pages: PostsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchGroupPosts(
	{ groupId, authorId, limit, offset }: Params,
	options?: InfiniteQueryOptions<Response>,
) {
	const client = useAxios();
	const queryKey = ["group", "posts", groupId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/groups/${groupId}/posts/count`);
		return response.data.postsCount;
		//need handler for total group post count
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`groups/${groupId}/posts`, {
			params: {
				authorId: authorId,
				limit: limit || 10,
				offset: pageParam,
			},
		});

		return response.data;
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
		...options,
	});
}
