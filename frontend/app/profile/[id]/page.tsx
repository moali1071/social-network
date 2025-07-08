"use client";

import { ProfileHeader, ProfilePosts, ProfilePrivate } from "@/components/profile";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/common";
import { use } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchIsFollowing } from "@/api/endpoints/users/follows";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";

export default function Profile({ params }: { params: Promise<{ id: number }> }) {
	const { id } = use(params);
	const { user: currentUser } = useAuth();

	const { data, isLoading } = useFetchUserBasicInfo({
		id,
		extraQueryKey: "profile",
	});

	const { data: isFollowingData } = useFetchIsFollowing(
		{ id: currentUser?.id || 0, userId: id || 0 },
		{ enabled: !!currentUser?.id && id === currentUser?.id },
	);

	if (isLoading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}

	if (!data) return <div>User not found</div>;

	const user = data?.user;

	const isPrivate = user?.isPublic === "true" ? false : true;
	const isCurrentUser = currentUser?.id === user?.id;
	const isFollowing = isFollowingData?.isFollowing;

	return (
		<div className="p-6 flex flex-col gap-6 sm:px-10 md:px-20 lg:px-32 xl:px-40">
			<ProfileHeader isLoading={isLoading} user={user} />

			<Separator />

			{(!isPrivate && isFollowing) || isCurrentUser ? <ProfilePosts user={user} /> : <ProfilePrivate />}
		</div>
	);
}
