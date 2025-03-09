"use client";

import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Follows } from "./Follows";
import { Separator } from "../ui/separator";
import { UserAvatar } from "../common";

export const UserCard = () => {
	return (
		<Card className="flex flex-col items-center justify-center text-center">
			<CardHeader className="flex flex-col items-center justify-center">
				<UserAvatar />
				<CardTitle className="text-lg font-bold">Full Name</CardTitle>
				<CardDescription className=" text-sm text-gray-600 pb-2">username</CardDescription>
				<p>Bio</p>
			</CardHeader>
			<CardContent className="flex flex-row gap-5">
				<Follows count={6969} title="Followers"></Follows>
				<Separator orientation="vertical"></Separator>
				<Follows count={6969} title="Following"></Follows>
			</CardContent>
			<CardFooter className="mt-4">
				<Button>Go to profile</Button>
			</CardFooter>
		</Card>
	);
};
