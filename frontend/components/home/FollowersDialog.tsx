import {
	Dialog,
	DialogContent,
	DialogDescription,
	// DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "../ui/dialog";
import { Skeleton } from "../ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchFollowersCount } from "@/api/endpoints/users/follows";

interface FollowersDialogProps {}

export const FollowersDialog = (props: FollowersDialogProps) => {
	const {} = props;

	const { user } = useAuth();

	const { data, isLoading } = useFetchFollowersCount({ id: user?.id || 0 }, { enabled: !!user?.id });

	return (
		<Dialog>
			<DialogTrigger>
				<div className="flex flex-col gap-2">
					{!isLoading ? <span className="font-bold">{data?.followersCount || 0}</span> : <Skeleton className="h-6" />}
					<span>Followers</span>
				</div>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Followers</DialogTitle>
					<DialogDescription>
						{/* This action cannot be undone. This will permanently delete your account and remove your data from our
						servers. */}
					</DialogDescription>
				</DialogHeader>
			</DialogContent>
		</Dialog>
	);
};
