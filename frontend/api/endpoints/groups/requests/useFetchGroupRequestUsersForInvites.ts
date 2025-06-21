import { IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
	search: string;
	limit?: number;
	offset?: number;
}

interface Response {
	users: IUser[];
}

export function useFetchGroupRequestsUsersForInvites(params: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", "requests", "invites", "users", params.groupId];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/groups/${params.groupId}/requests/invites/users`, {
			params: {
				search: params.search,
				limit: params.limit || 10,
				offset: params.offset || 0,
			},
		});

		return response?.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
