import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface Params {
	groupId: number;
}

interface GroupInviteUserBody {
	senderId: number;
	receiverId: number;
}

export function useGroupRequestInviteUser(params: Params, options?: MutationOptions<void, GroupInviteUserBody>) {
	const client = useAxios();
	const mutationKey = ["group", "requests", "invite-user"];

	const mutationFn = async (body: GroupInviteUserBody) => {
		const response = await client.post(`/groups/${params.groupId}/requests/invite`, body);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
