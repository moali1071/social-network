import { IGroupRequest, IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
}

interface Requests extends IGroupRequest {
	sender: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
}

interface Response {
	requests: Requests[];
}

export function useFetchGroupRequests(params: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", "requests", params.groupId];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/groups/${params.groupId}/requests`);

		return response?.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
