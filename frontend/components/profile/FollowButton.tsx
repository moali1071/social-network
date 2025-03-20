import { Button } from "../ui/button";
import { IUser } from "@/api/types";
import { Skeleton } from "../ui/skeleton";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchIsFollowing, useFetchIsPendingFollowRequest, useUnfollow } from "@/api/endpoints/users/follows";
import { useQueryClient } from "@tanstack/react-query";

interface FollowButtonProps {
	user?: IUser;
}

export const FollowButton = (props: FollowButtonProps) => {
	const { user } = props;
	const { user: currentUser } = useAuth();

	const isCurrentUser = user?.id === currentUser?.id;

	const queryClient = useQueryClient();

	const { data: isFollowingData, isLoading: isLoadingIsFollowing } = useFetchIsFollowing(
		{ id: user?.id || 0, userId: currentUser?.id || 0 },
		{ enabled: !!user?.id && !!currentUser?.id && !isCurrentUser },
	);

	const { data: isPendingData, isLoading: isLoadingIsPending } = useFetchIsPendingFollowRequest(
		{ id: user?.id || 0, userId: currentUser?.id || 0 },
		{ enabled: !!user?.id && !!currentUser?.id && !isCurrentUser },
	);

	const { mutate: unfollowMutate, isPending: isLoadingUnfollow } = useUnfollow(
		{ currentUserId: currentUser?.id || 0 },
		{
			onError: () => {
				toast.error("Failed to unfollow");
			},
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ["follows", "is-following"],
				});
				queryClient.invalidateQueries({
					queryKey: ["follows", "followings"],
				});
			},
		},
	);

	const isLoading = isLoadingIsFollowing || isLoadingIsPending;

	const isFollowing = isFollowingData?.isFollowing;
	const isPending = isPendingData?.isPendingRequest;

	return (
		<>
			{isLoading ? (
				<Skeleton className="w-20 h-10" />
			) : isFollowing ? (
				<Button loading={isLoadingUnfollow} variant="outline" onClick={() => unfollowMutate({ userId: user?.id || 0 })}>
					<i className="fas fa-user-minus"></i>
					Unfollow
				</Button>
			) : isPending ? (
				<Button variant="outline">
					<i className="fas fa-user-clock"></i>
					Requested
				</Button>
			) : (
				<Button variant="blue">
					<i className="fas fa-user-plus"></i>
					Follow
				</Button>
			)}
		</>
	);
};
