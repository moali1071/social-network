import { InfiniteQueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
	limit?: number;
	offset?: number;
}

interface Event {
	eventId: number;
	title: string;
	description: string;
	startAt: string;
	endAt: string;
	goingCount: number;
	notGoingCount: number;
	users: {
		id: number;
		firstName: string;
		lastName: string;
		nickname: string;
		profilePicture: string;
		status: string;
	};
}

interface EventsResponse {
	events: Event[];
}

interface Response {
	pages: EventsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchEvents({ groupId, limit, offset }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", "events", groupId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/events/${groupId}/count`);
		return response.data.eventsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`/events/${groupId}`, {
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
