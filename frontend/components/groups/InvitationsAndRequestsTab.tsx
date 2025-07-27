import { Alert, AlertTitle } from "../ui/alert";
import { CircleAlertIcon } from "lucide-react";
import { GroupInviteUserDialog } from "./GroupInviteUserDialog";
import { PendingInviteCard } from "./PendingInviteCard";
import { PendingRequestCard } from "./PendingRequestCard";
import { Spinner } from "../common";
import { useFetchGroupRequestInvites, useFetchGroupRequests } from "@/api/endpoints/groups/requests";

interface InvitationsAndRequestsTabProps {
	groupId: number;
	userId: number;
	isAuthor: boolean;
}

export const InvitationsAndRequestsTab = (props: InvitationsAndRequestsTabProps) => {
	const { groupId, userId, isAuthor } = props;

	const { data, isLoading } = useFetchGroupRequests({ groupId }, { enabled: isAuthor });
	const { data: invitationsData, isLoading: isLoadingInvitations } = useFetchGroupRequestInvites({ groupId });

	return (
		<div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-7">
			<div className="flex flex-col gap-4">
				<div className="flex items-center justify-between px-2">
					<h3 className="text-lg font-semibold">Pending Invitations</h3>

					<GroupInviteUserDialog
						buttonContent={<i className="fa-solid fa-plus"></i>}
						buttonProps={{ className: "w-7 h-7 p-0" }}
						groupId={groupId}
					/>
				</div>
				{invitationsData?.invites && invitationsData.invites.length > 0 ? (
					<ul className="space-y-2">
						{invitationsData.invites.map(invite => (
							<PendingInviteCard key={invite.id} invite={invite} />
						))}
					</ul>
				) : isLoadingInvitations ? (
					<Spinner className="h-10 w-10 mx-auto" />
				) : (
					<Alert variant="info">
						<div className="flex items-center gap-2">
							<CircleAlertIcon className="text-blue-500 dark:text-blue-400" />
							<AlertTitle>No pending invitations found for this group.</AlertTitle>
						</div>
					</Alert>
				)}
			</div>

			<div className="flex flex-col gap-4">
				<h3 className="text-lg font-semibold">Pending Requests</h3>
				{!isAuthor ? (
					<Alert variant="warning">
						<div className="flex items-center gap-2">
							<CircleAlertIcon className="text-yellow-500 dark:text-yellow-400" />
							<AlertTitle>You must be the group author to manage requests.</AlertTitle>
						</div>
					</Alert>
				) : isLoading ? (
					<Spinner className="h-10 w-10 mx-auto" />
				) : data?.requests && data.requests.length > 0 ? (
					<ul className="space-y-2">
						{data.requests.map(request => (
							<PendingRequestCard key={request.id} request={request} userId={userId} />
						))}
					</ul>
				) : (
					<Alert variant="info">
						<div className="flex items-center gap-2">
							<CircleAlertIcon className="text-blue-500 dark:text-blue-400" />
							<AlertTitle>No pending requests found for this group.</AlertTitle>
						</div>
					</Alert>
				)}
			</div>
		</div>
	);
};
