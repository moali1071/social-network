import { IGroup, InfiniteQueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit: number;
	offset: number;
}

interface GroupsResponse {
	groups: IGroup[];
}

interface Response {
	pages: GroupsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchGroups({ userId, limit, offset }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["groups", userId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get("/groups/count");
		return response.data.groupCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get("/groups", {
			params: {
				user: userId,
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
		...options,
	});
}
