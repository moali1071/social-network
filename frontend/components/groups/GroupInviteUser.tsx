import { Button } from "../ui/button";
import { IUser } from "@/api/types";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useGroupRequestInviteUser } from "@/api/endpoints/groups/requests";
import { useQueryClient } from "@tanstack/react-query";
import { UserAvatar } from "../common";

interface GroupInviteUserProps {
	groupId: number;
	user: IUser;
}

export const GroupInviteUser = (props: GroupInviteUserProps) => {
	const { groupId, user } = props;

	const { user: currentUser } = useAuth();

	const queryClient = useQueryClient();

	const { mutate, isPending, isSuccess, isError } = useGroupRequestInviteUser(
		{ groupId },
		{
			onError: () => {
				toast.error("Failed to invite user.");
			},
			onSuccess: () => {
				toast.success("User invited successfully.");
				queryClient.invalidateQueries({ queryKey: ["group", "requests", "invites"] });
			},
		},
	);

	return (
		<div className="flex items-center gap-4 p-2 rounded-md">
			<UserAvatar containerClassname="w-8 h-8 mx-0 my-0" fallback={user.name} src={user.profilePicture} />

			<div className="flex flex-col">
				<span>{user.name}</span>
				<span className="text-gray-500">{user.nickname}</span>
			</div>

			<Button
				className="ml-auto"
				disabled={isSuccess || isPending || isError}
				loading={isPending}
				size="sm"
				variant="blue"
				onClick={() => mutate({ senderId: currentUser?.id || 0, receiverId: user.id })}
			>
				{isSuccess ? "Invited" : "Invite"}
			</Button>
		</div>
	);
};
