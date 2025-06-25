import { Button } from "../ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useFollowRequestAccept, useFollowRequestReject } from "@/api/endpoints/users/follows";
import { useGroupRequestInviteAccept, useGroupRequestInviteReject } from "@/api/endpoints/groups/requests";

interface RequestButtonProps {
	requestType: string;
	type: "accept" | "reject";
	requestId?: number;
	receiverId?: number;
}

export const RequestButton = (props: RequestButtonProps) => {
	const { requestType, type, requestId, receiverId } = props;

	const { user: currentUser } = useAuth();

	const { mutate: requestInviteAccept, isPending: isPendingRequestInviteAccept } = useGroupRequestInviteAccept();
	const { mutate: requestInviteReject, isPending: isPendingRequestInviteReject } = useGroupRequestInviteReject();

	const { mutate: followRequestAccept, isPending: isPendingFollowRequestAccept } = useFollowRequestAccept();
	const { mutate: followRequestReject, isPending: isPendingFollowRequestReject } = useFollowRequestReject();

	const handleClick = () => {
		switch (requestType) {
			case "group_invite_pending":
				if (!requestId) return;

				if (type === "accept") {
					requestInviteAccept({ requestId });
				}
				if (type === "reject") {
					requestInviteReject({ requestId });
				}
				break;
			case "follow_request_pending":
				if (!receiverId) return;

				if (type === "accept") {
					followRequestAccept({ userId: receiverId, id: currentUser?.id || 0 });
				}

				if (type === "reject") {
					followRequestReject({ userId: receiverId, id: currentUser?.id || 0 });
				}
				break;
		}
	};

	const isLoading = (() => {
		switch (requestType) {
			case "group_invite_pending":
				return type === "accept" ? isPendingRequestInviteAccept : isPendingRequestInviteReject;
			case "follow_request_pending":
				return type === "accept" ? isPendingFollowRequestAccept : isPendingFollowRequestReject;
			default:
				return false;
		}
	})();

	return (
		<Button loading={isLoading} variant={type === "accept" ? "positive" : "destructive"} onClick={handleClick}>
			{type === "accept" ? <i className="fa-solid fa-check" /> : <i className="fa-solid fa-xmark" />}
		</Button>
	);
};
