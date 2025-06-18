import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	groupId: number;
}

export interface CreateGroupEventBody {
	title: string;
	description: string;
	startDate: string;
	endDate: string;
	authorId: number;
}

export function useGroupEventCreate(params: Params, options?: MutationOptions<void, CreateGroupEventBody>) {
	const client = useAxios();
	const mutationKey = ["group", "event", "create"];

	const mutationFn = async (body: CreateGroupEventBody) => {
		const response = await client.post(`/groups/${params.groupId}/events/create`, body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
