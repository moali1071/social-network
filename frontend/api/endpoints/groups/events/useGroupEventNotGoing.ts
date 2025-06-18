import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	eventId: number;
}

interface EventsNotGoingBody {
	userId: number;
}

export function useGroupEventNotGoing(params: Params, options?: MutationOptions<void, EventsNotGoingBody>) {
	const client = useAxios();
	const mutationKey = ["group", "event", "going"];

	const mutationFn = async (body: EventsNotGoingBody) => {
		const response = await client.post(`/groups/events/${params.eventId}/not-going`, body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
