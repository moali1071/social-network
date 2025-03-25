import { IComment, InfiniteQueryOptions, IPost, IReaction, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	id: number;
	limit?: number;
	offset?: number;
}

interface Post extends IPost {
	isLiked: boolean;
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

export function useFetchPosts({ id, limit, offset }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["user", "posts", id];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get("/posts/count", {
			params: {
				userId: id,
			},
		});
		return response.data.postsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get("/posts", {
			params: {
				userId: id,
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
