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
import { useFetchFollowingCount } from "@/api/endpoints/users/follows";

interface FollowingDialogProps {}

export const FollowingDialog = (props: FollowingDialogProps) => {
	const {} = props;

	const { user } = useAuth();

	const { data, isLoading } = useFetchFollowingCount({ id: user?.id || 0 }, { enabled: !!user?.id });

	return (
		<Dialog>
			<DialogTrigger>
				<div className="flex flex-col gap-2">
					{!isLoading ? <span className="font-bold">{data?.followingCount || 0}</span> : <Skeleton className="h-6" />}
					<span>Following</span>
				</div>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Following</DialogTitle>
					<DialogDescription>
						{/* This action cannot be undone. This will permanently delete your account and remove your data from our
						servers. */}
					</DialogDescription>
				</DialogHeader>
			</DialogContent>
		</Dialog>
	);
};
