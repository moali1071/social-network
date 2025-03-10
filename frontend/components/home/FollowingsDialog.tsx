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
import { useEffect } from "react";
import { useFetchFollowings, useFetchFollowingsCount } from "@/api/endpoints/users/follows";
import { useInView } from "react-intersection-observer";
import { UserAvatar } from "../common";

interface FollowingsDialogProps {}

export const FollowingsDialog = (props: FollowingsDialogProps) => {
	const {} = props;

	const { user } = useAuth();

	const { data, isLoading } = useFetchFollowingsCount({ id: user?.id || 0 }, { enabled: !!user?.id });

	const { ref, inView } = useInView();

	const {
		data: followingData,
		isLoading: followingIsLoading,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchFollowings({
		id: user?.id || 0,
		limit: 10,
		offset: 0,
	});

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	console.log(followingData);

	return (
		<Dialog>
			<DialogTrigger>
				<div className="flex flex-col gap-2">
					{!isLoading ? <span className="font-bold">{data?.followingsCount || 0}</span> : <Skeleton className="h-6" />}
					<span>Following</span>
				</div>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Following</DialogTitle>
					<DialogDescription asChild>
						<div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto py-5">
							{followingIsLoading ? (
								<>
									{[...Array(10)].map((_, index) => (
										<div key={index} className="flex items-center gap-2">
											<Skeleton className="w-10 h-10 rounded-full" />
											<Skeleton className="h-5 flex-1 max-w-[200px]" />
										</div>
									))}
								</>
							) : (
								followingData?.pages
									.flatMap(page => page.followings)
									.map((following, index) => (
										<div
											key={following.id}
											ref={
												index === (followingData.pages.flatMap(page => page.followings).length || 0) - 5 ? ref : null
											}
											className="flex items-center gap-4"
										>
											<UserAvatar
												className="w-10 h-10 mx-0 my-0"
												fallback={following.name}
												src={following.profilePicture}
											/>
											<span>{following.name}</span>
										</div>
									))
							)}
						</div>
					</DialogDescription>
				</DialogHeader>
			</DialogContent>
		</Dialog>
	);
};
