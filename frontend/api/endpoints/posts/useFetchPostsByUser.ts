import { IComment, InfiniteQueryOptions, IPost, IReaction, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit?: number;
	offset?: number;
}

interface Post extends IPost {
	likes: Array<Pick<IReaction, "authorId">>;
	comments: IComment[];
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

export function useFetchPostsByUser(params: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["user", "posts", "by-user", params.userId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/posts/by-user/${params.userId}/count`);
		return response.data.postsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`/posts/by-user/${params.userId}`, {
			params: {
				limit: params.limit || 10,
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
			const nextOffset = allPages.length * (params.limit || 10);
			return totalCount && nextOffset < totalCount ? nextOffset : undefined;
		},
		...options,
	});
}
