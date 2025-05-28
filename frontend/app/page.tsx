"use client";

import { CreatePostCard, PostCard } from "@/components/home";
import { LogoutButton, Spinner } from "@/components/common";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useFetchPosts } from "@/api/endpoints/posts/useFetchPosts";
import { useInView } from "react-intersection-observer";
import { useIsMobile } from "@/hooks/use-mobile";
import { UserCard } from "@/components/home/UserCard";

export default function Home() {
	const { isLoggedIn, user } = useAuth();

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
		<div className="grid grid-cols-1 md:grid-cols-[1fr_250px] gap-2 h-screen">
			<div className="flex flex-col space-y-3 overflow-y-auto w-full h-full pb-20 pr-5">
				<CreatePostCard />

				<Separator />

				<div className="flex flex-col gap-2">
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

					{isLoggedIn && <LogoutButton />}
				</div>
			)}
		</div>
	);
}
