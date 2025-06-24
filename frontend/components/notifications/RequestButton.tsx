import { Button } from "../ui/button";
import { useGroupRequestInviteAccept, useGroupRequestInviteReject } from "@/api/endpoints/groups/requests";

interface RequestButtonProps {
	requestType: string;
	type: "accept" | "reject";
	requestId?: number; // Optional, only needed for group invite actions
}

export const RequestButton = (props: RequestButtonProps) => {
	const { requestType, type, requestId } = props;

	const { mutate: requestInviteAccept, isPending: isPendingRequestInviteAccept } = useGroupRequestInviteAccept();
	const { mutate: requestInviteReject, isPending: isPendingRequestInviteReject } = useGroupRequestInviteReject();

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
		}
	};

	const isLoading = (() => {
		switch (requestType) {
			case "group_invite_pending":
				return type === "accept" ? isPendingRequestInviteAccept : isPendingRequestInviteReject;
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
