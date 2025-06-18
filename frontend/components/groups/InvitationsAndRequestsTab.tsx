import { Button } from "../ui/button";
import { Spinner, UserAvatar } from "../common";
import { useFetchGroupRequests } from "@/api/endpoints/groups/requests";
import dayjs from "dayjs";

interface InvitationsAndRequestsTabProps {
	groupId: number;
	userId: number;
}

export const InvitationsAndRequestsTab = (props: InvitationsAndRequestsTabProps) => {
	const { groupId, userId } = props;

	const { data, isLoading } = useFetchGroupRequests({ groupId });

	return (
		<div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-4">
			<div>
				<h3 className="text-lg font-semibold">Pending Invitations</h3>
				{/* Render invitations here */}
			</div>

			<div className="flex flex-col gap-4">
				<h3 className="text-lg font-semibold">Pending Requests</h3>
				{isLoading ? (
					<Spinner className="h-10 w-10 mx-auto" />
				) : data?.requests && data.requests.length > 0 ? (
					<ul className="space-y-2">
						{data.requests.map(request => (
							<li key={request.id} className="p-2 border rounded bg-gray-50 dark:bg-gray-900 dark:border-gray-700">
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
										<Button variant="blue">Accept</Button>
										<Button variant="destructive">Decline</Button>
									</div>
								</div>
							</li>
						))}
					</ul>
				) : (
					<p className="text-gray-500">No pending requests.</p>
				)}
			</div>
		</div>
	);
};
