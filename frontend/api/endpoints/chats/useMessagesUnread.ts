import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Response {
	newMsgs: number;
}

export function useMessagesUnread(userId: number, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["messages", userId, "unread"];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/messages/unread`, {
			params: { userId: userId },
		});
		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
