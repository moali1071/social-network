import { Button } from "../ui/button";
import { FollowButton } from "./FollowButton";
import { FollowersDialog, FollowingsDialog } from "../home";
import { IUser } from "@/api/types";
import { Skeleton } from "../ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { UserAvatar } from "../common";

interface ProfileHeaderProps {
  user?: IUser;
  isLoading: boolean;
}

export const ProfileHeader = (props: ProfileHeaderProps) => {
  const { user, isLoading } = props;
  const { user: currentUser } = useAuth();

  return (
    <div>
      <div className="flex justify-between items-center flex-wrap gap-6">
        <div className="flex items-center gap-6">
          <UserAvatar
            containerClassname="mx-0 my-0"
            fallback={user?.name}
            loading={isLoading}
            src={user?.profilePicture}
          />

          <div className="flex flex-col">
            <span className="font-bold">{user?.name}</span>
            <span className="text-gray-500">@{user?.nickname}</span>
          </div>
        </div>

        {currentUser?.id === user?.id ? (
          <Button>Edit Profile</Button>
        ) : (
          <div className="flex gap-2">
            <FollowButton user={user} />

            <Button>
              <i className="fas fa-envelope"></i>
              Message
            </Button>
          </div>
        )}
      </div>

      {user?.bio && <div className="my-6 text-sm">{user.bio}</div>}

      <div className="flex gap-6 mt-6">
        <FollowersDialog
          customTrigger={({ followersCount, loading }) => (
            <div className="flex gap-2">
              {!loading ? (
                <span className="font-bold">{followersCount || 0}</span>
              ) : (
                <Skeleton className="w-10 h-6" />
              )}
              <span className="text-gray-500">Followers</span>
            </div>
          )}
          userId={user?.id}
        />
        <FollowingsDialog
          customTrigger={({ followingsCount, loading }) => (
            <div className="flex gap-2">
              {!loading ? (
                <span className="font-bold">{followingsCount || 0}</span>
              ) : (
                <Skeleton className="w-10 h-6" />
              )}
              <span className="text-gray-500">Followers</span>
            </div>
          )}
          userId={user?.id}
        />
      </div>
    </div>
  );
};
