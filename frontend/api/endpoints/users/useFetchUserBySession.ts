import { getCookie } from "@/app/actions";
import { IUser, QueryOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useQuery } from "@tanstack/react-query";

interface Response {
	user: Pick<IUser, "id">;
}

export function useFetchUserBySession(options?: QueryOptions<Response>) {
	const client = useAxios();
	const queryKey = ["user", "session"];

	const request = async (): Promise<Response> => {
		const cookie = await getCookie("sessionId"); // Get the session ID from the cookie
		const sessionId = cookie?.value;

		const response = await client.get("/users/by-session", {
			headers: {
				Authorization: sessionId, // Pass the session ID directly
			},
		});

		return response.data;
	};

	return useQuery({
		queryFn: request,
		queryKey,
		...options,
	});
}
