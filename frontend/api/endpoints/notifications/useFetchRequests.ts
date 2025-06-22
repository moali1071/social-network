import { IGroupRequest, InfiniteQueryOptions, INotification, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit?: number;
	offset?: number;
}

export type RequestStruct = Pick<INotification, "id" | "receiverId" | "createdAt" | "updatedAt" | "type" | "isRead"> & {
	follow_pending: Pick<IFollow, "id" | "followerId" | "followingId"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
} & {
	group_request_pending: Pick<IGroupRequest, "id" | "senderId" | "receiverId" | "groupId" | "type" | "status"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
} & {
	group_invite_pending: Pick<IGroupRequest, "id" | "senderId" | "receiverId" | "groupId" | "type" | "status"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
};

interface RequestsResponse {
	requests: RequestStruct[];
}

interface Response {
	pages: RequestsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchRequests({ userId, limit = 15 }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["notifications", "requests", userId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/notifications/${userId}/requests/count`);
		return response.data.count;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }) => {
		const response = await client.get(`/notifications/${userId}/requests`, {
			params: {
				limit: limit,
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
			const nextOffset = allPages.length * (limit || 15);
			return totalCount && nextOffset < totalCount ? nextOffset : undefined;
		},
		...options,
	});
}
