"use client";

import { Button } from "@/components/ui/button";
import { CreatePostCard, PostCard } from "@/components/home";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/common";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useFetchPosts } from "@/api/endpoints/posts/useFetchPosts";
import { useInView } from "react-intersection-observer";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLogout } from "@/api/endpoints/auth";
import { UserCard } from "@/components/home/UserCard";

export default function Home() {
	const { logout, isLoggedIn, sessionId, user } = useAuth();

	const { mutate, isPending } = useLogout({
		onSuccess: () => {
			toast.success("Logged out successfully");
			logout();
		},
		onError: () => {
			toast.error("Failed to logout");
		},
	});

	const { ref, inView } = useInView();

	const isMobile = useIsMobile();

	const {
		data: postsData,
		isLoading: isLoadingPosts,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchPosts({ id: user?.id || 0, limit: 10, offset: 0 });

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	useEffect(() => {
		document.body.style.overflowY = "hidden";

		return () => {
			document.body.style.overflowY = "initial";
		};
	}, []);

	return (
		<div className="flex gap-5 w-full h-screen">
			<div className="flex flex-col space-y-4 overflow-y-auto w-full h-full pb-20">
				<CreatePostCard />

				<Separator />

				<div className="flex flex-col gap-5 flex-grow">
					{!isLoadingPosts && postsData?.pages.flatMap(page => page.posts).length === 0 ? (
						<span className="text-gray-500">No Posts</span>
					) : isLoadingPosts ? (
						<>
							{[...Array(5)].map((_, index) => (
								<Skeleton key={index} className="h-48" />
							))}
						</>
					) : (
						isSuccess &&
						postsData?.pages
							.flatMap(page => page.posts)
							.map((post, index) => (
								<div
									key={index}
									ref={index === (postsData.pages.flatMap(page => page.posts).length || 0) - 5 ? ref : null}
								>
									<PostCard post={post} />
								</div>
							))
					)}

					{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
				</div>
			</div>

			{!isMobile && (
				<div className="flex flex-col space-y-4">
					<UserCard />

					{isLoggedIn && (
						<Button loading={isPending} onClick={() => mutate({ sessionId })}>
							Logout
						</Button>
					)}
				</div>
			)}
		</div>
	);
}
