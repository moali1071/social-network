"use client";

import { Button } from "@/components/ui/button";
import { CreatePostCard } from "@/components/home";
import { Post } from "@/components/home/Post";
import { Separator } from "@/components/ui/separator";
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
		isLoading: postsIsLoading,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
		refetch,
	} = useFetchPosts({ id: user?.id || 0, limit: 10, offset: 0 });

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	console.log(postsData);

	return (
		<div className="grid grid-cols-5 gap-5">
			<div>
				<UserCard />
			</div>

			<div className="col-span-3 space-y-4">
				<CreatePostCard />

				<Separator />

				<div className="flex flex-col gap-5">
					{/* {[...Array(10)].map((_, index) => (
						<Post key={index} />
					))} */}
					{isSuccess &&
						postsData?.pages
							.flatMap(page => page.posts)
							.map((post, index) => (
								<div
									key={index}
									ref={index === (postsData.pages.flatMap(page => page.posts).length || 0) - 5 ? ref : null}
								>
									<Post post={post} />
								</div>
							))}
				</div>
			</div>
			{isLoggedIn && (
				<Button disabled={isPending} onClick={() => mutate({ sessionId })}>
					{isPending && <i className="fas fa-spinner fa-spin mr-2 text-blue-500" />}
					Logout
				</Button>
			)}
		</div>
	);
}
