"use client";

import { CreateGroupDialog } from "@/components/groups";
import { Spinner } from "@/components/common";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useMemo } from "react";
import { useFetchAllGroups, useFetchJoinedGroups } from "@/api/endpoints/groups";
import { useInView } from "react-intersection-observer";
import GroupCard from "@/components/groups/GroupCard";
import GroupSkeleton from "@/components/groups/GroupSkeleton";

export default function Groups() {
	const { user } = useAuth();

	const { data, isLoading, isSuccess, hasNextPage, isFetchingNextPage, fetchNextPage } = useFetchAllGroups({
		userId: user?.id || 0,
		limit: 15,
	});

	const {
		data: joinedGroupsData,
		isLoading: isLoadingJoinedGroups,
		isSuccess: isSuccessJoinedGroups,
		hasNextPage: joinedGroupsHasNextPage,
		isFetchingNextPage: isFetchingNextPageJoined,
		fetchNextPage: fetchNextPageJoined,
	} = useFetchJoinedGroups({
		userId: user?.id || 0,
		limit: 15,
	});

	const { ref, inView } = useInView();

	const { ref: joinedGroupsRef, inView: joinedGroupsInView } = useInView();

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	useEffect(() => {
		if (joinedGroupsInView && joinedGroupsHasNextPage) {
			fetchNextPageJoined();
		}
	}, [joinedGroupsInView, fetchNextPageJoined, joinedGroupsHasNextPage]);

	const allGroups = useMemo(() => data?.pages.flatMap(page => page.groups), [data]);
	const myGroups = useMemo(() => joinedGroupsData?.pages.flatMap(page => page.groups), [joinedGroupsData]);

	return (
		<>
			<Tabs className="flex flex-col gap-3" defaultValue="all">
				<TabsList>
					<TabsTrigger value="all">All Groups</TabsTrigger>
					<TabsTrigger value="joined">My Groups</TabsTrigger>
				</TabsList>
				<TabsContent value="all">
					<div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4 3xl:grid-cols-5 sm:pb-20 md:pb-0">
						{isLoading ? (
							<>
								{[...Array(12)].map((_, index) => (
									<GroupSkeleton key={index} />
								))}
							</>
						) : (
							isSuccess &&
							allGroups?.map((group, index) => (
								<div key={index} ref={index === (allGroups.length || 0) - 3 ? ref : null}>
									<GroupCard group={group} />
								</div>
							))
						)}
						{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
					</div>
				</TabsContent>
				<TabsContent value="joined">
					<div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4 3xl:grid-cols-5">
						{isLoadingJoinedGroups ? (
							<>
								{[...Array(8)].map((_, index) => (
									<GroupSkeleton key={index} />
								))}
							</>
						) : (
							isSuccessJoinedGroups &&
							myGroups?.map((group, index) => (
								<div key={index} ref={index === (myGroups.length || 0) - 3 ? joinedGroupsRef : null}>
									<GroupCard group={group} />
								</div>
							))
						)}
						{isFetchingNextPageJoined && <Spinner className="w-6 h-6 mx-auto" />}
					</div>
				</TabsContent>
			</Tabs>

			<CreateGroupDialog />
		</>
	);
}
