import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface NotificationsGroupReadBody {
	groupId: number;
	userId: number;
}

export function useNotificationsGroupRead(options?: MutationOptions<void, NotificationsGroupReadBody>) {
	const client = useAxios();
	const mutationKey = ["notifications", "group-read"];

	const mutationFn = async ({ groupId, userId }: NotificationsGroupReadBody) => {
		const response = await client.post(`/notifications/${groupId}/${userId}/read`);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
