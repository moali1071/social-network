import { IChat, InfiniteQueryOptions, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
	limit?: number;
	offset?: number;
}

export interface GroupChat extends IChat {
	sender: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
}

interface Response {
	pages: Array<{
		messages: GroupChat[];
	}>;
	pageParams: number[];
	totalCount: number;
}

export function useFetchGroupMessages(params: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["chats", "group-messages", params.groupId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/chats/${params.groupId}/messages/count`, {
			params: {
				group: params.groupId,
			},
		});
		return response.data.count;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`/chats/${params.groupId}/messages`, {
			params: {
				group: params.groupId,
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
			console.log("Fethed group messages:", data, "Total count:", totalCount);
			return { ...data, totalCount };
		},
		queryKey,
		initialPageParam: 0,
		getNextPageParam: (lastPage, allPages) => {
			const { totalCount } = lastPage;
			const nextOffset = allPages.length * (params.limit || 10);
			console.log("Last page:", lastPage, "Next offset:", nextOffset);
			return totalCount && nextOffset < totalCount ? nextOffset : undefined;
		},
		enabled: !!params.groupId,
		...options,
	});
}
