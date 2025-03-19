import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../ui/tooltip";
import { useAuth } from "@/contexts/AuthContext";
import { UserDropdownMenu } from "./UserDropdownMenu";
import { useRouter } from "next/navigation";

const items = [
	{
		title: "Home",
		url: "/",
	},
	{
		title: "Notifications",
		url: "#",
	},
	{
		title: "Messages",
		url: "#",
	},
	{
		title: "Groups",
		url: "#",
	},
	{
		title: "Search",
		url: "#",
	},
	{
		title: "Settings",
		url: "#",
	},
];

const icons = {
	Home: <i className="fa-solid fa-home text-2xl"></i>,
	Notifications: <i className="fa-solid fa-inbox text-2xl"></i>,
	Search: <i className="fa-solid fa-search text-2xl"></i>,
	Messages: <i className="fa-solid fa-envelope text-2xl"></i>,
	Groups: <i className="fa-solid fa-users text-2xl"></i>,
	Settings: <i className="fa-solid fa-cog text-2xl"></i>,
};

export const AppSidebar = () => {
	const { isLoggedIn } = useAuth();
	const { state } = useSidebar();

	const router = useRouter();

	return (
		<Sidebar className="border-r-gray-200 box-border dark:border-r-gray-900" collapsible="icon">
			<SidebarHeader className={state === "expanded" ? "p-5" : ""}>
				<div
					className={`rounded-full bg-blue-500 flex justify-center items-center ${
						state === "collapsed" ? "w-12 h-12" : "w-full h-full p-5"
					}`}
				>
					<span className="light: text-white">{state === "expanded" ? "Social Network" : "SN"}</span>
				</div>
			</SidebarHeader>

			<SidebarContent>
				{isLoggedIn && (
					<SidebarMenu className={`flex flex-col gap-6 pb-5 ${state === "collapsed" ? "pt-5" : ""}`}>
						{items.map(item => (
							<SidebarMenuItem key={item.title} className="flex flex-col items-center cursor-pointer">
								<Tooltip>
									<TooltipTrigger asChild>
										<SidebarMenuButton className="p-5" size="lg" asChild onClick={() => router.push(item.url)}>
											<div className={state === "collapsed" ? "flex-col items-center" : "flex items-center gap-4"}>
												{icons[item.title as keyof typeof icons]}
												<span className="text-lg">{item.title}</span>
											</div>
										</SidebarMenuButton>
									</TooltipTrigger>
									<TooltipContent className={state === "expanded" ? "hidden" : ""} side="right" sideOffset={10}>
										<p>{item.title}</p>
									</TooltipContent>
								</Tooltip>
							</SidebarMenuItem>
						))}
					</SidebarMenu>
				)}
			</SidebarContent>

			<SidebarFooter className="flex flex-col gap-0">
				{isLoggedIn && <UserDropdownMenu sidebarState={state} />}
				<div className={state === "expanded" ? "p-5 pl-4" : ""}>
					<ThemeSwitcher sidebarState={state} />
				</div>
			</SidebarFooter>
		</Sidebar>
	);
};
