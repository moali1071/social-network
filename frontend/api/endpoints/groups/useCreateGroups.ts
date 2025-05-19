import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface CreateGroupsBody {
	title: string;
	description: string;
	authorId: number;
}

export function useCreateGroups(options?: MutationOptions<void, CreateGroupsBody>) {
	const client = useAxios();
	const mutationKey = ["group", "create"];

	const mutationFn = async (body: CreateGroupsBody) => {
		const response = await client.post("/groups/create", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
