import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Response {
	groupId: number;
	userId: number;
}

export function useNotificationsGroupUpdate(groupId: number, userId: number, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["notifications", "group-update"];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/notifications/${groupId}/${userId}/update`);

		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
