"use client";

import { BackButton, Spinner } from "@/components/common";
import { CreatePostCard, PostCard } from "@/components/home";
import { EventsTab } from "@/components/groups/EventsTab";
import { GroupChatBox } from "@/components/groups/GroupChatBox";
import { InvitationsAndRequestsTab } from "@/components/groups";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { use, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchGroup } from "@/api/endpoints/groups";
import { useFetchGroupPosts } from "@/api/endpoints/groups/useFetchGroupPosts";
import { useFetchGroupsIsMember } from "@/api/endpoints/groups/useFetchGroupsIsMember";
import { useInView } from "react-intersection-observer";

export default function GroupPage({ params }: { params: Promise<{ id: number }> }) {
	const { id } = use(params);

	const { user } = useAuth();

	const { data, isLoading: isLoadingGroup } = useFetchGroup({ groupId: id });

	const { ref, inView } = useInView();

	const { data: isMember, isLoading: isLoadingMember } = useFetchGroupsIsMember(
		{ userId: user?.id || 0, groupId: id },
		{ enabled: !!user?.id },
	);

	const {
		data: postsData,
		isLoading: isLoadingPosts,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchGroupPosts(
		{ groupId: id, authorId: user?.id || 0, limit: 10, offset: 0 },
		{
			enabled: (isMember?.isMember || false) && !!user?.id,
		},
	);

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, hasNextPage, fetchNextPage]);

	if (isLoadingMember || isLoadingGroup || isMember === undefined) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	} else if (!isMember?.isMember) {
		return (
			<div className="flex justify-center items-center h-screen">
				<div className="text-lg font-semibold text-gray-600">You are not a member of this group.</div>
			</div>
		);
	}

	const group = data?.group;
	const posts = postsData?.pages.flatMap(page => page.posts) || [];
	const isAuthor = user?.id === group?.authorId;

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-start gap-2">
				<BackButton route="/groups" />
				<div className="flex flex-col">
					<h2 className="text-2xl font-bold mb-4">{group?.title}</h2>
					<span className="text-gray-500">{group?.description}</span>
				</div>
			</div>

			<Separator />

			<Tabs className="flex flex-col gap-3" defaultValue="posts">
				<TabsList>
					<TabsTrigger value="posts">Posts</TabsTrigger>
					<TabsTrigger value="events">Events</TabsTrigger>
					<TabsTrigger value="invitationsandrequests">Invitations & Requests</TabsTrigger>
				</TabsList>
				<TabsContent value="posts">
					<div className="flex flex-col gap-4">
						<CreatePostCard groupId={id} />

						{isLoadingPosts ? (
							<Spinner className="w-6 h-6" />
						) : !posts || posts.length === 0 ? (
							<div className="flex justify-center items-center h-40 text-lg font-semibold text-gray-600">
								No posts found for this group
							</div>
						) : (
							posts.map((post, index) => (
								<div key={index} ref={index === (posts.length || 0) - 5 ? ref : null}>
									<PostCard post={{ ...post, groupId: id }} />
								</div>
							))
						)}

						{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
					</div>
				</TabsContent>
				<TabsContent value="events">
					<EventsTab groupId={id} />
				</TabsContent>
				<TabsContent value="invitationsandrequests">
					<InvitationsAndRequestsTab groupId={id} isAuthor={isAuthor} userId={user?.id || 0} />
				</TabsContent>
			</Tabs>
			<GroupChatBox groupId={id} />
		</div>
	);
}
