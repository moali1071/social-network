import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface FollowsProps {
	title: "Followers" | "Following";
	count?: number;
}

export const Follows = ({ title, count }: FollowsProps) => {
	return (
		<AlertDialog>
			<AlertDialogTrigger>
				<div className="flex flex-col gap-2">
					<span className="font-bold">{count}</span>
					<span>{title}</span>
				</div>
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle className="flex justify-between">
						{title}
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
