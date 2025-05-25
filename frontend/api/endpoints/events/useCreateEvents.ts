import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface CreateEventsBody {
	groupId: number;
	title: string;
	description: string;
	startAt: string;
	endAt: string;
}

export function useCreateEvents(options?: MutationOptions<void, CreateEventsBody>) {
	const client = useAxios();
	const queryClient = useQueryClient();
	const mutationKey = ["event", "create"];

	const mutationFn = async (body: CreateEventsBody) => {
		const response = await client.post("/events/create", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["group", "events"] });
		},
		...options,
	});
}
