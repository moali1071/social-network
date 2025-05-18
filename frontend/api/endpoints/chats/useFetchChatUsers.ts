import { InfiniteQueryOptions, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit?: number;
	offset?: number;
	search?: string;
}

interface Response {
	pages: Array<{
		chatUsers: Array<Pick<IUser, "id" | "name" | "nickname" | "profilePicture">>;
	}>;
	pageParams: number[];
	totalCount: number;
}

export function useFetchChatUsers(params: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["chats", "users", params];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get("/chats/list/count", {
			params: {
				user: params.userId,
				search: params.search,
			},
		});
		return response.data.chatUsersCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get("/chats/list", {
			params: {
				limit: params.limit || 10,
				offset: pageParam,
				user: params.userId,
				search: params.search,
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
		enabled: !!params.userId,
		...options,
	});
}
