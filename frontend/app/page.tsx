"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export default function Home() {
	const { logout, isLoggedIn } = useAuth();
	return (
		<div>
			Social Network
			{isLoggedIn && <Button onClick={() => logout()}>Logout</Button>}
		</div>
	);
}
