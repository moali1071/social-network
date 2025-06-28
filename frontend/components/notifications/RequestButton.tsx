import { Button } from "../ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useFollowRequestAccept, useFollowRequestReject } from "@/api/endpoints/users/follows";
import {
	useGroupRequestAccept,
	useGroupRequestInviteAccept,
	useGroupRequestInviteReject,
	useGroupRequestReject,
} from "@/api/endpoints/groups/requests";

interface RequestButtonProps {
	requestType: string;
	type: "accept" | "reject";
	requestId?: number;
	senderId?: number;
}

export const RequestButton = (props: RequestButtonProps) => {
	const { requestType, type, requestId, senderId } = props;

	const { user: currentUser } = useAuth();

	const { mutate: groupRequestInviteAccept, isPending: isPendingGroupRequestInviteAccept } =
		useGroupRequestInviteAccept();
	const { mutate: groupRequestInviteReject, isPending: isPendingGroupRequestInviteReject } =
		useGroupRequestInviteReject();

	const { mutate: groupRequestReject, isPending: isPendingGroupRequestReject } = useGroupRequestAccept();
	const { mutate: groupRequestAccept, isPending: isPendingGroupRequestAccept } = useGroupRequestReject();

	const { mutate: followRequestAccept, isPending: isPendingFollowRequestAccept } = useFollowRequestAccept();
	const { mutate: followRequestReject, isPending: isPendingFollowRequestReject } = useFollowRequestReject();

	const handleClick = () => {
		switch (requestType) {
			case "group_invite_pending":
				if (!requestId) return;

				if (type === "accept") {
					groupRequestInviteAccept({ requestId });
				}
				if (type === "reject") {
					groupRequestInviteReject({ requestId });
				}
				break;
			case "follow_pending":
				if (!senderId) return;

				if (type === "accept") {
					followRequestAccept({ userId: currentUser?.id || 0, id: senderId });
				}

				if (type === "reject") {
					followRequestReject({ userId: currentUser?.id || 0, id: senderId });
				}
				break;
			case "group_request_pending":
				console.log("group request", requestId, currentUser?.id);
				if (!requestId) return;

				if (type === "accept") {
					groupRequestAccept({ requestId, userId: currentUser?.id || 0 });
				}
				if (type === "reject") {
					groupRequestReject({ requestId, userId: currentUser?.id || 0 });
				}
				break;
		}
	};

	const isLoading = (() => {
		switch (requestType) {
			case "group_invite_pending":
				return type === "accept" ? isPendingGroupRequestInviteAccept : isPendingGroupRequestInviteReject;
			case "follow_pending":
				return type === "accept" ? isPendingFollowRequestAccept : isPendingFollowRequestReject;
			case "group_request_pending":
				return type === "accept" ? isPendingGroupRequestAccept : isPendingGroupRequestReject;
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
