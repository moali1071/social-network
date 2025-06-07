import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

export interface CreateEventBody {
	groupId: number;
	title: string;
	description: string;
	startDate: string;
	endDate: string;
	authorId: number;
}

export function useEventCreate(options?: MutationOptions<void, CreateEventBody>) {
	const client = useAxios();
	const mutationKey = ["event", "create"];

	const mutationFn = async (body: CreateEventBody) => {
		const response = await client.post("/events/create", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
