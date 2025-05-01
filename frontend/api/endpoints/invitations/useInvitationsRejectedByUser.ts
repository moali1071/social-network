import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface InvitationsRejectedUserBody {
	receiverId: number;
	groupId: number;
}

export function useInvitationsRejectedByUser(options?: MutationOptions<void, InvitationsRejectedUserBody>) {
	const client = useAxios();
	const mutationKey = ["invitations", "rejected-user"];

	const mutationFn = async (body: InvitationsRejectedUserBody) => {
		const response = await client.post("/invitations/reject/user", body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
