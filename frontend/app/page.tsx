"use client";

import { Button } from "@/components/ui/button";
import { CreatePostCard } from "@/components/home";
import { Post } from "@/components/home/Post";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useLogout } from "@/api/endpoints/auth";
import { UserCard } from "@/components/home/UserCard";

export default function Home() {
	const { logout, isLoggedIn, sessionId } = useAuth();

	const { mutate, isPending } = useLogout({
		onSuccess: () => {
			toast.success("Logged out successfully");
			logout();
		},
		onError: () => {
			toast.error("Failed to logout");
		},
	});

	return (
		<div className="grid grid-cols-5 gap-5">
			<div>
				<UserCard />
			</div>

			<div className="col-span-3 space-y-4">
				<CreatePostCard />

				<Separator />

				<div className="flex flex-col gap-5">
					<Post />
					<Post />
					<Post />
					<Post />
					<Post />
					<Post />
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
