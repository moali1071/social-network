import { Button } from "../ui/button";
import { IUser } from "@/api/types";
import { Skeleton } from "../ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchIsFollowing } from "@/api/endpoints/users/follows";

interface FollowButtonProps {
	user?: IUser;
}

export const FollowButton = (props: FollowButtonProps) => {
	const { user } = props;
	const { user: currentUser } = useAuth();

	const isCurrentUser = user?.id === currentUser?.id;

	const { data, isLoading: isLoadingIsFollowing } = useFetchIsFollowing(
		{ id: user?.id || 0, userId: currentUser?.id || 0 },
		{ enabled: !!user?.id && !!currentUser?.id && !isCurrentUser },
	);

	const isFollowing = data?.isFollowing;

	return (
		<>
			{isLoadingIsFollowing ? (
				<Skeleton className="w-20 h-10" />
			) : isFollowing ? (
				<Button variant="outline">
					<i className="fas fa-user-minus"></i>
					Unfollow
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
