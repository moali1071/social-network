import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { EditProfileSheet } from "./EditProfileSheet";
import { FollowButton } from "./FollowButton";
import { FollowersDialog, FollowingsDialog } from "../home";
import { IUser } from "@/api/types";
import { LogoutButton, UserAvatar } from "../common";
import { Skeleton } from "../ui/skeleton";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchChatUsers } from "@/api/endpoints/chats/useFetchChatUsers";
import {
	useFetchIsPendingFollowRequest,
	useFollowRequestAccept,
	useFollowRequestReject,
} from "@/api/endpoints/users/follows";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

interface ProfileHeaderProps {
	user: IUser;
	isLoading: boolean;
}

export const ProfileHeader = (props: ProfileHeaderProps) => {
	const { user, isLoading } = props;
	const { user: currentUser } = useAuth();

	const isMobile = useIsMobile();

	const router = useRouter();

	const isCurrentUser = currentUser?.id === user.id;

	const queryClient = useQueryClient();

	const { data: chatUsersData } = useFetchChatUsers({ userId: currentUser?.id || 0 }, { enabled: !!currentUser });
	const chatUsers = chatUsersData?.pages.flatMap(page => page.chatUsers) || [];
	const canMsg = chatUsers.some(chatUser => chatUser.id === user.id);

	const { data: isPendingData, isLoading: isLoadingIsPending } = useFetchIsPendingFollowRequest(
		{ id: user.id || 0, userId: currentUser?.id || 0 },
		{ enabled: !!currentUser?.id && !isCurrentUser },
	);

	const { mutate: followRequestAcceptMutate, isPending: isLoadingFollowRequestAccept } = useFollowRequestAccept({
		onError: () => {
			toast.error("Failed to accept follow request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["follows", "followings"],
			});
			queryClient.invalidateQueries({
				queryKey: ["follows", "followings", "count"],
			});
			queryClient.invalidateQueries({
				queryKey: ["follows", "is-pending-follow-request"],
			});
		},
	});

	const { mutate: followRequestRejectMutate, isPending: isLoadingFollowRequestReject } = useFollowRequestReject({
		onError: () => {
			toast.error("Failed to reject follow request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["follows", "is-pending-follow-request"],
			});
		},
	});

	return (
		<div>
			<div className="flex justify-between items-center flex-wrap gap-6">
				<div className="flex items-center gap-6">
					<UserAvatar
						containerClassname="mx-0 my-0"
						fallback={user.name}
						loading={isLoading}
						src={user.profilePicture}
					/>

					<div className="flex flex-col">
						<span className="font-bold">{user.name}</span>
						<span className="text-gray-500">@{user.nickname}</span>
					</div>
				</div>

				{isCurrentUser ? (
					<div className="flex gap-2">
						<EditProfileSheet user={user} />

						{isMobile && (
							<LogoutButton
								buttonContent={
									<div className="flex items-center gap-2">
										<i className="fas fa-sign-out-alt"></i>
										Logout
									</div>
								}
							/>
						)}
					</div>
				) : (
					<div className="flex gap-2">
						<FollowButton user={user} />

						<Button disabled={!canMsg} onClick={() => router.push(`/messages?userId=${user.id}`)}>
							<i className="fas fa-envelope"></i>
							Message
						</Button>
					</div>
				)}
			</div>

			{user.bio && <div className="my-6 text-sm">{user.bio}</div>}

			<div className="flex gap-6 mt-6">
				<FollowersDialog
					customTrigger={({ followersCount, loading }) => (
						<div className="flex gap-2">
							{!loading ? <span className="font-bold">{followersCount || 0}</span> : <Skeleton className="w-10 h-6" />}
							<span className="text-gray-500">Followers</span>
						</div>
					)}
					userId={user.id}
				/>
				<FollowingsDialog
					customTrigger={({ followingsCount, loading }) => (
						<div className="flex gap-2">
							{!loading ? <span className="font-bold">{followingsCount || 0}</span> : <Skeleton className="w-10 h-6" />}
							<span className="text-gray-500">Following</span>
						</div>
					)}
					userId={user.id}
				/>
			</div>

			{isPendingData?.isPendingRequest && !isLoadingIsPending && (
				<div className="mt-6">
					<Alert variant="info">
						<div className="flex gap-2 justify-between items-center">
							<AlertDescription>{user.name} wants to follow you</AlertDescription>

							<div className="flex gap-2">
								<Button
									loading={isLoadingFollowRequestAccept}
									size="sm"
									onClick={() => followRequestAcceptMutate({ userId: currentUser?.id || 0, id: user.id || 0 })}
								>
									Accept
								</Button>
								<Button
									loading={isLoadingFollowRequestReject}
									size="sm"
									variant="destructive"
									onClick={() => followRequestRejectMutate({ userId: currentUser?.id || 0, id: user.id || 0 })}
								>
									Decline
								</Button>
							</div>
						</div>
					</Alert>
				</div>
			)}
		</div>
	);
};
