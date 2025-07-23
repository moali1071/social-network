import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Response {
	message: string;
	isRead: boolean;
}

export function useFetchNotificationsGroupUpdate(groupId: number, userId: number, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["notifications", "group-update"];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/notifications/${groupId}/${userId}/update`);

		console.log("Fetched notifications for group update:", response.data);

		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
