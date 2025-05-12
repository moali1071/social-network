import { IChat, InfiniteQueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	chatId: number;
	limit?: number;
	offset?: number;
}

interface Response {
	pages: Array<{
		messages: IChat[];
	}>;
	pageParams: number[];
	totalCount: number;
}

export function useFetchUserMessages(params: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["chats", "user-messages", params.userId, params.chatId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get("/messages/count", {
			params: {
				user: params.userId,
				chat: params.chatId,
			},
		});
		return response.data.messagesCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get("/messages", {
			params: {
				user: params.userId,
				chat: params.chatId,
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
		getPreviousPageParam: (firstPage, allPages) => {
			const { totalCount } = firstPage;
			const prevOffset = (allPages.length - 1) * (params.limit || 10);
			return totalCount && prevOffset > 0 ? prevOffset : undefined;
		},
		getNextPageParam: (lastPage, allPages) => {
			const { totalCount } = lastPage;
			const nextOffset = allPages.length * (params.limit || 10);
			return totalCount && nextOffset < totalCount ? nextOffset : undefined;
		},
		enabled: !!params.userId && !!params.chatId,
		...options,
	});
}
