import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface NotificationsReadBody {
	userId: number;
}

export function useNotificationsRead(options?: MutationOptions<void, NotificationsReadBody>) {
	const client = useAxios();
	const mutationKey = ["notifications", "read"];

	const mutationFn = async ({ userId }: NotificationsReadBody) => {
		const response = await client.post(`/notifications/${userId}/read`);
		return response?.data;
	};

	return useMutation({
		mutationFn,
		mutationKey,
		...options,
	});
}
