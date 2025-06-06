import { IGroup, IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	groupId: number;
}

interface Group extends IGroup {
	author: IUser;
}

interface Response {
	group: Group;
}

export function useFetchGroup(params: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["group", params.groupId];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/groups/${params.groupId}`);
		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
