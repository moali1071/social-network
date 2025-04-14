import { IUser } from "../../types/user";
import { useAxios } from "../../hooks/useAxios";
import { useInfiniteQuery } from "@tanstack/react-query";

interface UseSearchUsersProps {
	searchQuery: string;
}

export const useSearchUsers = ({ searchQuery }: UseSearchUsersProps) => {
	const axios = useAxios();

	return useInfiniteQuery({
		queryKey: ["search-users", searchQuery],
		queryFn: async ({ pageParam = 0 }) => {
			const { data } = await axios.get<IUser[]>(`/misc/search?search=${searchQuery}&offset=${pageParam}`);
			return {
				users: data || [],
				nextPage: data?.length === 5 ? pageParam + 5 : undefined,
			};
		},
		initialPageParam: 0,
		getNextPageParam: lastPage => lastPage.nextPage,
		enabled: searchQuery.length > 0,
	});
};
