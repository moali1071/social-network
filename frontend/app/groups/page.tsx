"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchGroups } from "@/api/endpoints/groups/useFetchGroups";
import GroupCard from "@/components/groups/GroupCard";
import GroupSkeleton from "@/components/groups/GroupSkeleton";

export default function Groups() {
	const { user } = useAuth();

	const { data, isLoading, isSuccess, hasNextPage, isFetchingNextPage, fetchNextPage } = useFetchGroups({
		userId: user?.id || 0,
		limit: 10,
		offset: 0,
	});

	// console.log(data);

	const allGroups = data?.pages.flatMap(page => page.groups);

	const myGroups = allGroups?.filter(group => group.isMember);

	return (
		<>
			<Tabs className="flex flex-col gap-3" defaultValue="all">
				<TabsList>
					<TabsTrigger value="all">All Groups</TabsTrigger>
					<TabsTrigger value="joined">My Groups</TabsTrigger>
				</TabsList>
				<TabsContent value="all">
					<div className="grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-4 3xl:grid-cols-5">
						{isLoading ? (
							<>
								{[...Array(8)].map((_, index) => (
									<GroupSkeleton key={index} />
								))}
							</>
						) : (
							isSuccess && allGroups?.map(group => <GroupCard key={group.id} group={group} />)
						)}
					</div>
				</TabsContent>
				<TabsContent value="joined">
					<div className="grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-4 3xl:grid-cols-5">
						{myGroups?.map(group => <GroupCard key={group.id} group={group} />)}
					</div>
				</TabsContent>
			</Tabs>
		</>
	);
}
