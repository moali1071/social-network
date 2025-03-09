import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	id: number;
}

interface Response {
	followingCount: number;
}

export function useFetchFollowingCount(params: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["follows", "following", "count", params.id];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/users/${params.id}/following/count`);

		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
