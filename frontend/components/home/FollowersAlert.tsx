import {
	AlertDialog,
	// AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "../ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchFollowersCount } from "@/api/endpoints/users/follows";

interface FollowersAlertProps {}

export const FollowersAlert = (props: FollowersAlertProps) => {
	const {} = props;

	const { user } = useAuth();

	const { data, isLoading } = useFetchFollowersCount({ id: user?.id || 0 }, { enabled: !!user?.id });

	return (
		<AlertDialog>
			<AlertDialogTrigger>
				<div className="flex flex-col gap-2">
					{!isLoading ? <span className="font-bold">{data?.followersCount || 0}</span> : <Skeleton className="h-6" />}
					<span>Followers</span>
				</div>
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle className="flex justify-between">
						Followers
						<AlertDialogCancel>Back</AlertDialogCancel>
					</AlertDialogTitle>
					<AlertDialogDescription>
						{/* This action cannot be undone. This will permanently delete your
            account and remove your data from our servers. */}
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>{/* <AlertDialogAction>Continue</AlertDialogAction> */}</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};
