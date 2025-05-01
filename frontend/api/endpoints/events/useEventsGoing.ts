import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface EventsGoingBody {
	eventId: number;
	userId: number;
}

export function useEventsGoing(options?: MutationOptions<void, EventsGoingBody>) {
	const client = useAxios();
	const mutationKey = ["event", "going"];

	const mutationFn = async (body: EventsGoingBody) => {
		const response = await client.post("/events/going", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
