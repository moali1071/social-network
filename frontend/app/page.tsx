"use client";

import { Button } from "@/components/ui/button";
import { CreatePostCard } from "@/components/home";
import { PostCard } from "@/components/home/PostCard";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/common";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useFetchPosts } from "@/api/endpoints/posts/useFetchPosts";
import { useInView } from "react-intersection-observer";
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

	return (
		<div className="flex gap-5 w-full h-full">
			<div className="flex flex-col space-y-4 h-full flex-1">
				<CreatePostCard />

				<Separator />

				<div className="flex flex-col gap-5 flex-grow">
					{isSuccess &&
						postsData?.pages
							.flatMap(page => page.posts)
							.map((post, index) => (
								<div
									key={index}
									ref={index === (postsData.pages.flatMap(page => page.posts).length || 0) - 5 ? ref : null}
								>
									<PostCard post={post} />
								</div>
							))}

					{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
				</div>
			</div>

			<div className="flex flex-col space-y-4">
				<UserCard />

				{isLoggedIn && (
					<Button loading={isPending} onClick={() => mutate({ sessionId })}>
						{isPending && <i className="fas fa-spinner fa-spin mr-2 text-blue-500" />}
						Logout
					</Button>
				)}
			</div>
		</div>
	);
}
