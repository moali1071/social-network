import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import { Spinner, UserAvatar } from "../common";
import { useAuth } from "@/contexts/AuthContext";
import { useDebouncedCallback } from "use-debounce";
import { useEffect, useState } from "react";
import { useFetchFollowings, useFetchFollowingsCount } from "@/api/endpoints/users/follows";
import { useInView } from "react-intersection-observer";
import { useRouter } from "next/navigation";

interface FollowingsDialogProps {
	userId?: number;
	customTrigger?: ({ followingsCount, loading }: { followingsCount: number; loading: boolean }) => React.ReactNode;
}

export const FollowingsDialog = (props: FollowingsDialogProps) => {
	const { customTrigger, userId } = props;

	const { user } = useAuth();

	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");

	const router = useRouter();

	const debouncedSearch = useDebouncedCallback(q => {
		setSearch(q);
	}, 1000);

	const { data, isLoading } = useFetchFollowingsCount(
		{ id: userId ? userId : user?.id || 0 },
		{ enabled: userId ? true : !!user?.id },
	);

	const { ref, inView } = useInView();

	const {
		data: followingData,
		isLoading: followingIsLoading,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
		refetch,
	} = useFetchFollowings({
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
				if (data?.followingsCount === 0) return;
				setOpen(!open);
			}}
		>
			<DialogTrigger className={data?.followingsCount === 0 ? "cursor-default" : "cursor-pointer"}>
				{customTrigger?.({
					followingsCount: data?.followingsCount || 0,
					loading: isLoading,
				}) || (
					<div className="flex flex-col gap-2">
						{!isLoading ? (
							<span className="font-bold">{data?.followingsCount || 0}</span>
						) : (
							<Skeleton className="h-6" />
						)}
						<span>Following</span>
					</div>
				)}
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Following</DialogTitle>
					<div className="pt-5">
						<Input
							className="w-full bg-gray-200 dark:bg-gray-600 focus-visible:ring-0"
							defaultValue={search}
							placeholder="Search following"
							onChange={e => debouncedSearch(e.target.value)}
						/>
					</div>
				</DialogHeader>
				<div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto">
					{!followingIsLoading && followingData?.pages.flatMap(page => page.followings).length === 0 ? (
						<span className="text-gray-500">No following</span>
					) : followingIsLoading ? (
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
						followingData?.pages
							.flatMap(page => page.followings)
							.map((following, index) => (
								<div
									key={following.id}
									ref={index === (followingData.pages.flatMap(page => page.followings).length || 0) - 5 ? ref : null}
									className="flex items-center gap-4"
								>
									<UserAvatar
										containerClassname="w-10 h-10 mx-0 my-0"
										fallback={following.name}
										src={following.profilePicture}
									/>
									<span
										className="text-sm font-semibold cursor-pointer transition-colors duration-200 ease-in-out hover:text-blue-500 dark:hover:text-blue-400"
										onClick={() =>
											router.push(following?.nickname ? `/${following.nickname}` : `/profile/${following?.id}`)
										}
									>
										{following.name}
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
