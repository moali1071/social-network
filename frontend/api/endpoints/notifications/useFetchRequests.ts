import { IGroupRequest, InfiniteQueryOptions, INotification, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit?: number;
	offset?: number;
}

interface FollowPending extends Pick<IFollow, "id" | "followerId" | "followingId"> {
	user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
}

interface GroupRequestPending
	extends Pick<IGroupRequest, "id" | "senderId" | "receiverId" | "groupId" | "type" | "status"> {
	user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
}

interface GroupInvitePending
	extends Pick<IGroupRequest, "id" | "senderId" | "receiverId" | "groupId" | "type" | "status"> {
	user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
}

export interface IRequest extends INotification {
	follow_pending: FollowPending;
	group_request_pending: GroupRequestPending;
	group_invite_pending: GroupInvitePending;
}

interface RequestsResponse {
	requests: IRequest[];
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
