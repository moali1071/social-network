import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface InvitationsSentBody {
	senderId: number;
	receiverId: number;
	groupId: number;
}

export function useInvitationsSent(options?: MutationOptions<void, InvitationsSentBody>) {
	const client = useAxios();
	const mutationKey = ["invitations", "sent"];

	const mutationFn = async (body: InvitationsSentBody) => {
		const fixedBody = {
			senderId: Number(body.senderId),
			receiverId: Number(body.receiverId),
			groupId: Number(body.groupId),
		};
		const response = await client.post("/invitations/sent", fixedBody);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
