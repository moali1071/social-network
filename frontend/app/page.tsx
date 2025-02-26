"use client";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/common";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchUserBySession } from "@/api/endpoints/users";
import { useLogout } from "@/api/endpoints/auth";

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

	const { data } = useFetchUserBySession({ enabled: !!sessionId });

	console.log(data?.user);

	return (
		<div>
			Social Network
			{isLoggedIn && (
				<Button disabled={isPending} onClick={() => mutate({ sessionId })}>
					{isPending && <i className="fas fa-spinner fa-spin mr-2 text-blue-500" />}
					Logout
				</Button>
			)}
			<DatePicker />
		</div>
	);
}
