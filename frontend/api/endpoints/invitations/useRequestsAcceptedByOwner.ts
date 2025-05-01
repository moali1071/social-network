import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface RequestsAcceptedOwnerBody {
	ownerId: number;
	receiverId: number;
	groupId: number;
}

export function useInvitationsRejectedByOwner(options?: MutationOptions<void, RequestsAcceptedOwnerBody>) {
	const client = useAxios();
	const mutationKey = ["requests", "accepted-owner"];

	const mutationFn = async (body: RequestsAcceptedOwnerBody) => {
		const response = await client.post("/requests/accept/owner", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
