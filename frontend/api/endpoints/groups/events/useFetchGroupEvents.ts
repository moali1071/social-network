import { IGroupEvent } from "@/api/types/group-event";
import { InfiniteQueryOptions, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
	limit?: number;
	offset?: number;
}

export interface GroupEvent extends IGroupEvent {
	author: IUser;
	goingCount: number;
	notGoingCount: number;
	users: Array<IUser & { status: string }>;
}

interface EventsResponse {
	events: GroupEvent[];
}

interface Response {
	pages: EventsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchGroupEvents({ groupId, limit, offset }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", "events", groupId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/groups/${groupId}/events/count`);
		return response.data.eventsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`/groups/${groupId}/events`, {
			params: {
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
