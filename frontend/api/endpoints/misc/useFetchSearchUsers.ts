import { IUser } from "@/api/types/user";
import { QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	search: string;
	limit?: number;
	offset?: number;
}

interface Response {
	users: IUser[];
}

export const useFetchSearchUsers = (params: Params, options?: QueryOptions<Response>) => {
	const client = useAxios();
	const queryKey = ["search-users", params.search];

	const request = async (): Promise<Response> => {
		const response = await client.get("/misc/search", {
			params: {
				search: params.search,
				limit: params.limit || 10,
				offset: params.offset || 0,
			},
		});
		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
};
