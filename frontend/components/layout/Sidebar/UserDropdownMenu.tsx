import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { UserAvatar } from "@/components/common";
import { useRouter } from "next/navigation";

interface UserDropdownMenuProps {
	sidebarState: "expanded" | "collapsed";
}

export const UserDropdownMenu = (props: UserDropdownMenuProps) => {
	const { sidebarState } = props;

	const { user: currentUser, logout } = useAuth();

	const router = useRouter();

	const { data, isLoading } = useFetchUserBasicInfo({ id: currentUser?.id || 0 }, { enabled: !!currentUser?.id });

	const user = data?.user;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button className="focus-visible:ring-0 py-10" variant="ghost">
					{sidebarState === "expanded" ? (
						<>
							<div className="flex items-center gap-4 w-full">
								<UserAvatar
									containerClassname="mx-0 my-0 w-10 h-10"
									fallback={user?.name}
									loading={isLoading}
									src={user?.profilePicture}
								/>

								{isLoading ? <Skeleton className="w-28 h-5" /> : <span>{user?.name}</span>}
							</div>

							<i className="fa-solid fa-chevron-right"></i>
						</>
					) : (
						<UserAvatar
							avatarClassname="w-10 h-10"
							containerClassname="mx-0 my-0 w-10 h-10"
							fallback={user?.name}
							loading={isLoading}
							src={user?.profilePicture}
						/>
					)}
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end" alignOffset={12} side="right" sideOffset={12}>
				<div className="flex items-center gap-4 p-3">
					<UserAvatar
						containerClassname="w-10 h-10 mx-0 my-0"
						fallback={user?.name}
						loading={isLoading}
						src={user?.profilePicture}
					/>
					<span>{user?.name}</span>
				</div>

				<DropdownMenuSeparator />

				<DropdownMenuItem
					className="cursor-pointer"
					onClick={() => router.push(user?.nickname ? `/${user.nickname}` : `/profile/${currentUser?.id}`)}
				>
					<i className="fa-regular fa-user-circle"></i>
					<span>Profile</span>
				</DropdownMenuItem>

				<DropdownMenuItem className="cursor-pointer" onClick={logout}>
					<i className="fa-regular fa-sign-out"></i>
					<span>Logout</span>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
