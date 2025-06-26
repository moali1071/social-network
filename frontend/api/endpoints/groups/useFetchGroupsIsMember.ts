import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";
import { QueryOptions } from "@/api/types";

interface Params {
	userId: number;
	groupId: number;
}

interface Response {
	isMember: boolean;
}

export function useFetchGroupsIsMember({ userId, groupId }: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	return useQuery({
		queryKey: ["groups", "is-member", groupId, userId],
		queryFn: async (): Promise<Response> => {
			const response = await client.get(`/groups/${groupId}/is-member`, {
				params: {
					userId: userId,
				},
			});
			console.log("useFetchGroupsIsMember response", response);
			return response.data;
		},
		...options,
	});
}
