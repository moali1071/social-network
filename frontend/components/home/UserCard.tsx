"use client";

import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FollowersDialog, FollowingsDialog } from "@/components/home";
import { Separator } from "../ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { UserAvatar } from "../common";
import { useRouter } from "next/navigation";

export const UserCard = () => {
	const { user: currentUser } = useAuth();

	const router = useRouter();

	const { data, isLoading } = useFetchUserBasicInfo({ id: currentUser?.id || 0 }, { enabled: !!currentUser?.id });

	const user = data?.user;

	return (
		<Card className="flex flex-col items-center justify-center text-center">
			<CardHeader className="flex flex-col items-center justify-center">
				<UserAvatar fallback={user?.name} loading={isLoading} src={user?.profilePicture} />
				<CardTitle className="text-lg font-bold">{user?.name}</CardTitle>
				{user?.nickname && <CardDescription className=" text-md text-gray-600 pb-2">{user?.nickname}</CardDescription>}
				{user?.bio && <span className="text-sm">{user?.bio}</span>}
			</CardHeader>
			<CardContent className="flex">
				<div className="flex flex-row gap-5">
					<FollowersDialog />
					<Separator orientation="vertical" />
					<FollowingsDialog />
				</div>
			</CardContent>
			<CardFooter className="mt-4">
				<Button
					className="w-full"
					onClick={() => router.push(user?.nickname ? `/${user.nickname}` : `/profile/${user?.id}`)}
				>
					Go to Profile
				</Button>
			</CardFooter>
		</Card>
	);
};
