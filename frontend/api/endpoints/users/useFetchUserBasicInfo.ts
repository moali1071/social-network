import { IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Params {
	id: number;
}

interface Response {
	user: IUser;
}

export function useFetchUserBasicInfo(params: Params, options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["user", "basic-info"];

	const request = async (): Promise<Response> => {
		const response = await client.get(`/users/${params.id}/basic-info`);

		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
