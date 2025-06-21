import { IGroupRequest, IUser } from "@/api/types";
import { UserAvatar } from "../common";
import dayjs from "dayjs";

interface PendingInviteCardProps {
	invite: IGroupRequest & {
		sender: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
		receiver: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
}

export const PendingInviteCard = (props: PendingInviteCardProps) => {
	const { invite } = props;

	return (
		<li className="p-2 border rounded bg-gray-50 dark:bg-gray-900 dark:border-gray-700">
			<div className="flex gap-2">
				<UserAvatar containerClassname="mx-0 my-0 w-10 h-10" fallback={invite.receiver.name} />
				<div className="flex flex-col gap-2">
					<p className="font-medium">{invite.receiver.nickname || invite.receiver.name}</p>
					<p className="text-sm text-gray-500">
						{invite.sender.nickname || invite.sender.name} has invited them to join the group
					</p>
					<p className="text-xs text-gray-400">{dayjs(invite.createdAt).format("MMM D, YYYY h:mm A")}</p>
				</div>
			</div>
		</li>
	);
};
