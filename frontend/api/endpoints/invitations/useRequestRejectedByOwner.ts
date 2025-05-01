import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface RequestsRejectedOwnerBody {
	ownerId: number;
	receiverId: number;
	groupId: number;
}

export function useRequestsRejectedByOwner(options?: MutationOptions<void, RequestsRejectedOwnerBody>) {
	const client = useAxios();
	const mutationKey = ["requests", "rejected-owner"];

	const mutationFn = async (body: RequestsRejectedOwnerBody) => {
		const response = await client.post("/request/reject/owner", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
