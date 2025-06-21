import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	eventId: number;
	userId: number;
}

interface Response {
	status: "Going" | "Not Going";
}

export function useFetchGroupEventUserStatus(params: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", "event", "user-status", params.eventId, params.userId];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/groups/events/${params.eventId}/check-user-status`, {
			params: { userId: params.userId },
		});
		return response?.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		enabled: !!params.eventId && !!params.userId,
		...options,
	});
}
