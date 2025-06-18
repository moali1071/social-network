import { Button } from "../ui/button";
import { IGroupRequest, IUser } from "@/api/types";
import { toast } from "sonner";
import { useGroupRequestAccept, useGroupRequestReject } from "@/api/endpoints/groups/requests";
import { useQueryClient } from "@tanstack/react-query";
import { UserAvatar } from "../common";
import dayjs from "dayjs";

interface PendingRequestCardProps {
	request: IGroupRequest & {
		sender: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
	userId: number;
}

export const PendingRequestCard = (props: PendingRequestCardProps) => {
	const { request, userId } = props;

	const queryClient = useQueryClient();

	const { mutate: acceptRequest, isPending: isLoadingAcceptRequest } = useGroupRequestAccept({
		onError: () => {
			toast.error("An error occurred while accepting the request!");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["group", "requests"],
			});
		},
	});
	const { mutate: rejectRequest, isPending: isLoadingRejectRequest } = useGroupRequestReject({
		onError: () => {
			toast.error("An error occurred while rejecting the request!");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["group", "requests"],
			});
		},
	});

	return (
		<li className="p-2 border rounded bg-gray-50 dark:bg-gray-900 dark:border-gray-700">
			<div className="flex items-center justify-between">
				<div className="flex gap-2">
					<UserAvatar containerClassname="mx-0 my-0 w-10 h-10" fallback={request.sender.name} />
					<div className="flex flex-col gap-2">
						<p className="font-medium">{request.sender.nickname || request.sender.name}</p>
						<p className="text-sm text-gray-500">Requested to join the group</p>
						<p className="text-xs text-gray-400">{dayjs(request.createdAt).format("MMM D, YYYY h:mm A")}</p>
					</div>
				</div>

				<div className="flex space-x-2">
					<Button
						loading={isLoadingAcceptRequest}
						variant="blue"
						onClick={() => acceptRequest({ requestId: request.id, userId })}
					>
						Accept
					</Button>
					<Button
						loading={isLoadingRejectRequest}
						variant="destructive"
						onClick={() => rejectRequest({ requestId: request.id, userId })}
					>
						Reject
					</Button>
				</div>
			</div>
		</li>
	);
};
