import { IGroupRequest, IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
}

interface Requests extends IGroupRequest {
	sender: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	receiver: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
}

interface Response {
	invites: Requests[];
}

export function useFetchGroupRequestInvites(params: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", "requests", "invites", params.groupId];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/groups/${params.groupId}/requests/invites`);

		return response?.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
