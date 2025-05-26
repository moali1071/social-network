import { IChat, InfiniteQueryOptions, IUser } from "@/api/types";
import { useAxios } from "../../hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit?: number;
}

type Chat = Pick<IChat, "id" | "message" | "senderId" | "isRead" | "createdAt"> & {
	user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
};

interface ChatsResponse {
	chats: Chat[];
}

export interface Response {
	pages: ChatsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchChats({ userId, limit = 10 }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["chats", userId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get("/chats/count", {
			params: {
				user: userId,
			},
		});
		return response.data.chatsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get("/chats", {
			params: {
				user: userId,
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
