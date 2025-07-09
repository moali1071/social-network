import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import { Spinner, UserAvatar } from "../common";
import { useAuth } from "@/contexts/AuthContext";
import { useDebouncedCallback } from "use-debounce";
import { useEffect, useState } from "react";
import { useFetchFollowers, useFetchFollowersCount } from "@/api/endpoints/users/follows";
import { useInView } from "react-intersection-observer";
import { useRouter } from "next/navigation";

interface FollowersDialogProps {
	userId?: number;
	customTrigger?: ({ followersCount, loading }: { followersCount: number; loading: boolean }) => React.ReactNode;
}

export const FollowersDialog = (props: FollowersDialogProps) => {
	const { customTrigger, userId } = props;

	const { user } = useAuth();

	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");

	const router = useRouter();

	const debouncedSearch = useDebouncedCallback(q => {
		setSearch(q);
	}, 1000);

	const { data, isLoading } = useFetchFollowersCount(
		{ id: userId ? userId : user?.id || 0 },
		{ enabled: userId ? true : !!user?.id },
	);

	const { ref, inView } = useInView();

	const {
		data: followersData,
		isLoading: followersIsLoading,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
		refetch,
	} = useFetchFollowers({
		id: userId ? userId : user?.id || 0,
		limit: 10,
		offset: 0,
		search,
	});

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	useEffect(() => {
		refetch();
	}, [search]);

	return (
		<Dialog
			open={open}
			onOpenChange={() => {
				if (data?.followersCount === 0) return;
				setOpen(!open);
			}}
		>
			<DialogTrigger className={data?.followersCount === 0 ? "cursor-default" : "cursor-pointer"}>
				{customTrigger?.({
					followersCount: data?.followersCount || 0,
					loading: isLoading,
				}) || (
					<div className="flex flex-col gap-2">
						{!isLoading ? <span className="font-bold">{data?.followersCount || 0}</span> : <Skeleton className="h-6" />}
						<span>Followers</span>
					</div>
				)}
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Followers</DialogTitle>
					<div className="pt-5">
						<Input
							className="w-full bg-gray-200 dark:bg-gray-600 focus-visible:ring-0"
							defaultValue={search}
							placeholder="Search followers"
							onChange={e => debouncedSearch(e.target.value)}
						/>
					</div>
				</DialogHeader>

				<div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto">
					{!followersIsLoading && followersData?.pages.flatMap(page => page.followers).length === 0 ? (
						<span className="text-gray-500">No followers</span>
					) : followersIsLoading ? (
						<>
							{[...Array(10)].map((_, index) => (
								<div key={index} className="flex items-center gap-2">
									<Skeleton className="w-10 h-10 rounded-full" />
									<Skeleton className="h-5 flex-1 max-w-[200px]" />
								</div>
							))}
						</>
					) : (
						isSuccess &&
						followersData?.pages
							.flatMap(page => page.followers)
							.map((follower, index) => (
								<div
									key={follower.id}
									ref={index === (followersData.pages.flatMap(page => page.followers).length || 0) - 5 ? ref : null}
									className="flex items-center gap-4"
								>
									<UserAvatar
										containerClassname="w-10 h-10 mx-0 my-0"
										fallback={follower.name}
										src={follower.profilePicture}
									/>
									<span
										className="text-sm font-semibold cursor-pointer transition-colors duration-200 ease-in-out hover:text-blue-500 dark:hover:text-blue-400"
										onClick={() =>
											router.push(follower?.nickname ? `/${follower.nickname}` : `/profile/${follower?.id}`)
										}
									>
										{follower.name}
									</span>
								</div>
							))
					)}

					{isFetchingNextPage && <Spinner className="flex-1" size="small" />}
				</div>
			</DialogContent>
		</Dialog>
	);
};
