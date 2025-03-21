import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

export interface UserUpdateBody {
	firstName: string;
	lastName: string;
	gender: string;
	dateOfBirth: string;
	nickname?: string;
	email: string;
	password?: string;
	profilePicture?: string;
	isPublic: string;
	bio?: string;
}

interface Params {
	id: number;
}

export function useUserUpdate(params: Params, options?: MutationOptions<void, UserUpdateBody>) {
	const client = useAxios();
	const mutationKey = ["user", "update"];

	const mutationFn = async (body: UserUpdateBody) => {
		const response = await client.put(`/users/${params.id}`, body);

		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
