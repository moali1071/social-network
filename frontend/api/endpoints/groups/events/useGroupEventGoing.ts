import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	eventId: number;
}

interface EventsGoingBody {
	userId: number;
}

export function useGroupEventGoing(params: Params, options?: MutationOptions<void, EventsGoingBody>) {
	const client = useAxios();
	const mutationKey = ["group", "event", "going"];

	const mutationFn = async (body: EventsGoingBody) => {
		const response = await client.post(`/groups/events/${params.eventId}/going`, body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
