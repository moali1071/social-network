import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface InvitationsAcceptedUserBody {
	receiverId: number;
	groupId: number;
}

export function useInvitationsAcceptedByUser(options?: MutationOptions<void, InvitationsAcceptedUserBody>) {
	const client = useAxios();
	const mutationKey = ["invitations", "accepted-user"];

	const mutationFn = async (body: InvitationsAcceptedUserBody) => {
		const response = await client.post("/invitations/accept/user", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
