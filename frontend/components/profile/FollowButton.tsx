import { Button } from "../ui/button";
import { IUser } from "@/api/types";
import { Skeleton } from "../ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import {
  useFetchIsFollowing,
  useFetchIsPendingFollowRequest,
} from "@/api/endpoints/users/follows";

interface FollowButtonProps {
  user?: IUser;
}

export const FollowButton = (props: FollowButtonProps) => {
  const { user } = props;
  const { user: currentUser } = useAuth();

  const isCurrentUser = user?.id === currentUser?.id;

  const { data: isFollowingData, isLoading: isLoadingIsFollowing } =
    useFetchIsFollowing(
      { id: user?.id || 0, userId: currentUser?.id || 0 },
      { enabled: !!user?.id && !!currentUser?.id && !isCurrentUser },
    );

  const { data: isPendingData, isLoading: isLoadingIsPending } =
    useFetchIsPendingFollowRequest(
      { id: user?.id || 0, userId: currentUser?.id || 0 },
      { enabled: !!user?.id && !!currentUser?.id && !isCurrentUser },
    );

  const isLoading = isLoadingIsFollowing || isLoadingIsPending;

  const isFollowing = isFollowingData?.isFollowing;
  const isPending = isPendingData?.isPendingRequest;

  return (
    <>
      {isLoading ? (
        <Skeleton className="w-20 h-10" />
      ) : isFollowing ? (
        <Button variant="outline">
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
