"use client";

import { Button } from "@/components/ui/button";
import { Post } from "@/components/home/Post";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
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

	console.log(user);

	return (
		<div className="grid grid-cols-5 gap-5">
			<UserCard></UserCard>
			<div className="col-span-3 flex flex-col gap-5 border-2 border-dashed">
				Social Network
				<Post></Post>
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
