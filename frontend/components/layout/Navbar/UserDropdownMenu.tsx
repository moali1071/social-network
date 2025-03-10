import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { UserAvatar } from "@/components/common";

export const UserDropdownMenu = () => {
	const { user: currentUser, logout } = useAuth();

	const { data, isLoading } = useFetchUserBasicInfo({ id: currentUser?.id || 0 }, { enabled: !!currentUser?.id });

	const user = data?.user;

	return (
		<HoverCard closeDelay={100} openDelay={100}>
			<HoverCardTrigger asChild>
				{isLoading ? (
					<Skeleton className="w-32 h-9 rounded-full" />
				) : (
					<Button className="flex items-center rounded-full" variant="secondary">
						<UserAvatar className="w-5 h-5" fallback={user?.name} loading={isLoading} src={user?.profilePicture} />
						<span>{user?.name}</span>
					</Button>
				)}
			</HoverCardTrigger>
			<HoverCardContent className="mr-5 p-0" sideOffset={20}>
				<div className="flex items-center gap-4 p-3">
					<UserAvatar
						className="w-10 h-10 mx-0 my-0"
						fallback={user?.name}
						loading={isLoading}
						src={user?.profilePicture}
					/>
					<span>{user?.name}</span>
				</div>

				<Separator orientation="horizontal" />

				<div className="flex flex-col p-3 gap-2">
					<Button className="flex justify-start" variant="ghost">
						<i className="fa-regular fa-user-circle"></i>
						<span>Profile</span>
					</Button>
					<Button className="flex justify-start" variant="ghost">
						<i className="fa-regular fa-cog"></i>
						<span>Settings</span>
					</Button>
					<Button className="flex justify-start" variant="ghost" onClick={logout}>
						<i className="fa-regular fa-sign-out"></i>
						<span>Logout</span>
					</Button>
				</div>
			</HoverCardContent>
		</HoverCard>
	);
};
