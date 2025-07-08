"use client";

import { ProfileHeader, ProfilePosts, ProfilePrivate } from "@/components/profile";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/common";
import { use } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchIsFollowing } from "@/api/endpoints/users/follows";
import { useFetchUserByNickname } from "@/api/endpoints/users";

export default function Profile({ params }: { params: Promise<{ nickname: string }> }) {
	const { nickname } = use(params);
	const { user: currentUser } = useAuth();

	const { data, isLoading } = useFetchUserByNickname({ nickname });

	const { data: isFollowingData } = useFetchIsFollowing(
		{ id: currentUser?.id || 0, userId: data?.user.id || 0 },
		{ enabled: !!currentUser?.id && data?.user.id === currentUser?.id },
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
