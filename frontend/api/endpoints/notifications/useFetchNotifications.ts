import {
	IChat,
	IComment,
	IGroupEvent,
	IGroupRequest,
	InfiniteQueryOptions,
	INotification,
	IReaction,
	IUser,
} from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	userId: number;
	limit?: number;
	offset?: number;
}

export type NotificationStruct = Pick<
	INotification,
	"id" | "receiverId" | "createdAt" | "updatedAt" | "type" | "isRead"
> & {
	chat: Pick<IChat, "id" | "senderId" | "receiverId" | "groupId" | "message" | "attachments"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
} & {
	comment: Pick<IComment, "id" | "authorId" | "postId" | "content" | "attachments"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
} & {
	reaction: Pick<IReaction, "id" | "authorId" | "postId" | "commentId" | "chatId" | "reaction"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
} & {
	follow_accepted: Pick<IFollow, "id" | "followerId" | "followingId"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
} & {
	group_request_accepted: Pick<IGroupRequest, "id" | "senderId" | "receiverId" | "groupId" | "type" | "status"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
} & {
	group_event: Pick<IGroupEvent, "id" | "groupId" | "title"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
};

interface NotificationsResponse {
	notifications: NotificationStruct[];
}

interface Response {
	pages: NotificationsResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchNotifications({ userId, limit = 15 }: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["notifications", userId];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/notifications/${userId}/count`);
		return response.data.count;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const response = await client.get(`/notifications/${userId}`, {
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
