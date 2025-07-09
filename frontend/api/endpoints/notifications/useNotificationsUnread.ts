import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Response {
	newNotifs: number;
}

export function useNotificationsUnread(userId: number, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["notifications", userId, "unread"];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/notifications/${userId}/unread`);

		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
