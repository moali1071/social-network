import { InfiniteQueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
	limit?: number;
	offset?: number;
}

interface Requests {
	id: number;
	senderId: number;
	receiverId: number;
	groupId: number;
	type: string;
	status: string;
	createdAt: string;
	sender: {
		id: number;
		firstName: string;
		lastName: string;
		nickname: string;
		profilePicture: string;
	};
}

interface RequestsResponse {
	requests: Requests[];
}

interface Response {
	pages: RequestsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchRequests({ groupId, limit, offset }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", "invitrequestsations", groupId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/requests/${groupId}/count`);
		return response.data.eventsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`/requests/${groupId}`, {
			params: {
				limit: limit || 5,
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
			const nextOffset = allPages.length * (limit || 5);
			return totalCount && nextOffset < totalCount ? nextOffset : undefined;
		},
		...options,
	});
}
