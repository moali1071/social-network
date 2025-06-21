import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface GroupRequestInviteAcceptBody {
	requestId: number;
}

export function useGroupRequestInviteAccept(options?: MutationOptions<void, GroupRequestInviteAcceptBody>) {
	const client = useAxios();
	const mutationKey = ["group", "request", "invite", "accept"];

	const mutationFn = async (body: GroupRequestInviteAcceptBody) => {
		const response = await client.post(`/groups/requests/invites/${body.requestId}/accept`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
