import { IGroup, InfiniteQueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit: number;
}

interface Group extends IGroup {
	authorName: string;
	memberCount: number;
	isMember: boolean;
}

interface GroupsResponse {
	groups: Group[];
}

interface Response {
	pages: GroupsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchJoinedGroups({ userId, limit }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["groups", "joined", userId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get("/groups/joined/count", {
			params: {
				user: userId,
			},
		});
		return response.data.groupsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get("/groups/joined", {
			params: {
				user: userId,
				limit: limit || 15,
				offset: pageParam,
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
			const nextOffset = allPages.length * (limit || 15);
			return totalCount && nextOffset < totalCount ? nextOffset : undefined;
		},
		...options,
	});
}
