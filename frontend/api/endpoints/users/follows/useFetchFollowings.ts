import { InfiniteQueryOptions, IUser } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface Params {
	id: number;
	limit?: number;
	offset?: number;
}

interface FollowingResponse {
	followings: IUser[];
}

interface Response {
	pages: FollowingResponse[];
	pageParams: number[];
	totalCount: number;
}

export function useFetchFollowings(params: Params, options?: InfiniteQueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["users", "following", params.id];

	const fetchTotalCount = async (): Promise<number> => {
		const response = await client.get(`/users/${params.id}/followings/count`);
		return response.data.followingsCount;
	};

	const request = async ({ pageParam = 0 }: { pageParam?: number }): Promise<Response> => {
		const offset = pageParam * (params.limit || 10);

		const response = await client.get(`/users/${params.id}/followings`, {
			params: {
				limit: params.limit || 10,
				offset,
			},
		});

		return response.data;
	};

	return useInfiniteQuery({
		queryFn: async ({ pageParam = 0 }) => {
			const data = await request({ pageParam: pageParam as number });
			const totalCount = await fetchTotalCount();
			return { ...data, totalCount };
		},
		queryKey,
		initialPageParam: params.offset ? Math.floor(params.offset / (params.limit || 10)) : 0,
		getNextPageParam: (lastPage, pages) => {
			const { totalCount } = lastPage;
			const nextPage = pages.length;
			const nextOffset = nextPage * (params.limit || 10);
			return nextOffset < totalCount ? nextPage : false;
		},
		...options,
	});
}
