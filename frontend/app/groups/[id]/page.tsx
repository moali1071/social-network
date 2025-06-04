"use client";

import { BackButton, Spinner } from "@/components/common";
import { CreatePostCard, PostCard } from "@/components/home";
import { EventsAndInvitationsTab } from "@/components/groups/EventsAndInvitationsTab";
import { EventsListCard } from "@/components/events/EventsListCard";
import { Separator } from "@radix-ui/react-dropdown-menu";
import { use, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchGroupPosts } from "@/api/endpoints/groups/useFetchGroupPosts";
import { useInView } from "react-intersection-observer";

export default function GroupPage({ params }: { params: Promise<{ id: number }> }) {
	const { id } = use(params);
	const groupId = id;

	const { user } = useAuth();
	const senderId = user?.id ?? 0;

	const authorId = id;

	const { ref, inView } = useInView();

	const {
		data: postsData,
		isLoading,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchGroupPosts({ groupId, authorId, limit: 10, offset: 0 });

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, hasNextPage, fetchNextPage]);

	if (isLoading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}

	const posts = postsData?.pages.flatMap(page => (page.posts ? page.posts : []));

	return (
		<div>
			<div className="mb-4">
				<BackButton />
			</div>
			<div className="grid grid-cols-1 md:grid-cols-[1fr_400px] gap-2 h-screen">
				<div className="flex flex-col space-y-3 overflow-y-auto w-full h-full pb-20 pr-5">
					<CreatePostCard groupId={groupId} />
					<Separator />
					<div className="flex flex-col gap-2">
						{!posts || posts.length === 0 ? (
							<div className="flex justify-center items-center h-40 text-lg font-semibold text-gray-600">
								No posts found for this group
							</div>
						) : (
							<div className="flex flex-col gap-5 flex-grow">
								{postsData?.pages
									.flatMap(page => page.posts)
									.filter(post => post !== null && post !== undefined)
									.map((post, index) => (
										<div
											key={index}
											ref={index === (postsData.pages.flatMap(page => page.posts).length || 0) - 5 ? ref : null}
										>
											<PostCard post={{ ...post, groupId }} />
										</div>
									))}

								{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
							</div>
						)}
					</div>
				</div>

				<div className="flex flex-col space-y-4">
					<EventsAndInvitationsTab groupId={groupId} senderId={senderId} />
					<EventsListCard groupId={groupId} />
				</div>
			</div>
		</div>
	);
}
