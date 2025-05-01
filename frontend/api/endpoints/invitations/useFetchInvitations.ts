import { InfiniteQueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit?: number;
	offset?: number;
}

interface Invitation {
	id: number;
	senderId: number;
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

interface InvitationsResponse {
	invitations: Invitation[];
}

interface Response {
	pages: InvitationsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchInvitations({ userId, limit, offset }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", "invitations", userId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/invitations/${userId}/count`);
		return response.data.eventsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`/invitations/${userId}`, {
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
