import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface EventsNotGoingBody {
	eventId: number;
	userId: number;
}

export function useEventsNotGoing(options?: MutationOptions<void, EventsNotGoingBody>) {
	const client = useAxios();
	const mutationKey = ["event", "going"];

	const mutationFn = async (body: EventsNotGoingBody) => {
		const response = await client.post("/events/notgoing", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
