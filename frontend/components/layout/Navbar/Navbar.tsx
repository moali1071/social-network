import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { useAuth } from "@/contexts/AuthContext";
import { UserDropdownMenu } from "./UserDropdownMenu";
import { useRouter } from "next/navigation";

export const Navbar = () => {
	const { isLoggedIn } = useAuth();

	const router = useRouter();

	return (
		<div className="p-4 text-white flex justify-between items-center">
			<span className="text-black text-xl dark:text-white">SN</span>

			<div className="flex items-center space-x-2">
				{isLoggedIn && (
					<Button className="rounded-full flex items-center" onClick={() => router.push("/")}>
						<i className="fa-regular fa-house"></i>
						<span className="font-bold">Home</span>
					</Button>
				)}

				<ThemeSwitcher />

				{isLoggedIn && (
					<>
						<Separator className="h-10" orientation="vertical" />
						<UserDropdownMenu />
					</>
				)}
			</div>
		</div>
	);
};
