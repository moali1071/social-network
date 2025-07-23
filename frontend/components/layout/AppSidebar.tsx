import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { SearchUserDropdown } from "@/components/SearchDropdown";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useMessagesUnread } from "@/api/endpoints/chats/useMessagesUnread";
import { useNotificationsRead, useNotificationsUnread } from "@/api/endpoints/notifications";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { UserDropdownMenu } from "./UserDropdownMenu";
import { useWebSocketContext } from "@/contexts/WebSocketContext";

const items = [
	{
		title: "Home",
		url: "/",
	},
	{
		title: "Notifications",
		url: "/notifications",
	},
	{
		title: "Messages",
		url: "/messages",
	},
	{
		title: "Groups",
		url: "/groups",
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

export const MenuIcon = ({ active, name }: { active: boolean; name: string }) => {
	const iconType = active ? "solid" : "regular";
	switch (name) {
		case "Home":
			return <i className={`fa-${iconType} fa-home text-2xl`}></i>;
		case "Notifications":
			return <i className={`fa-${iconType} fa-bell text-2xl`}></i>;
		case "Messages":
			return <i className={`fa-${iconType} fa-envelope text-2xl`}></i>;
		case "Groups":
			return <i className={`fa-${iconType} fa-users text-2xl`}></i>;
		case "Search":
			return <i className={`fa-${iconType} fa-magnifying-glass text-2xl`}></i>;
		case "Settings":
			return <i className={`fa-${iconType} fa-gear text-2xl`}></i>;
		default:
			return null;
	}
};

export const AppSidebar = () => {
	const { user, isLoggedIn } = useAuth();
	const { state, setOpen } = useSidebar();

	const [openDropdown, setOpenDropdown] = useState(false);

	const router = useRouter();

	const pathname = usePathname();

	const queryClient = useQueryClient();

	const { onWSMessage } = useWebSocketContext();

	const { data: notificationsUnread } = useNotificationsUnread(user?.id ?? 0, { enabled: !!user?.id });
	const unreadNotifs = notificationsUnread?.newNotifs === 1 ? true : false;

	const { data: messagesUnread } = useMessagesUnread(user?.id ?? 0, { enabled: !!user?.id });
	const unreadMsgs = messagesUnread?.newMsgs === 1 ? true : false;

	const [markNotifs, setMarkNotifs] = useState<boolean>(unreadNotifs);
	const [markMsgs, setMarkMsgs] = useState<boolean>(unreadMsgs);

	useEffect(() => {
		setMarkNotifs(unreadNotifs);
		setMarkMsgs(unreadMsgs);
	}, [unreadNotifs, unreadMsgs]);

	onWSMessage(data => {
		switch (data.type) {
			case "NEW_NOTIFICATION":
			case "NOTIFICATION_UPDATE":
			case "NEW_REQUEST":
			case "REQUEST_UPDATE":
			case "NOTIFICATION_REQUEST_UPDATE":
				setMarkNotifs(true);
				break;
			case "CHAT_MESSAGE":
				setMarkMsgs(true);
				break;
		}
	});

	const { mutate: readNotifications } = useNotificationsRead();

	const isNotifsPage = pathname === "/notifications";
	const isMessagesPage = pathname === "/messages";

	useEffect(() => {
		if (!isNotifsPage || !unreadNotifs) return;
		setMarkNotifs(false);
		readNotifications({ userId: user?.id ?? 0 });
		queryClient.invalidateQueries({ queryKey: ["notifications", user?.id, "unread"] });
	}, [isNotifsPage, unreadNotifs]);

	useEffect(() => {
		if (!isMessagesPage) return;
		setMarkMsgs(false);
	}, [isMessagesPage]);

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
										<DropdownMenu
											open={openDropdown}
											onOpenChange={open => {
												if (item.title === "Search") setOpenDropdown(open);
											}}
										>
											<DropdownMenuTrigger asChild>
												<SidebarMenuButton
													className="p-5 data-[active=true]:bg-transparent data-[active=true]:font-bold"
													isActive={pathname === item.url}
													size="lg"
													asChild
													onClick={() => {
														if (item.title === "Search") setOpen(false);
														router.push(item.url);
													}}
												>
													<div className={state === "collapsed" ? "flex-col items-center" : "flex items-center gap-4"}>
														<div
															className={item.title === "Notifications" || item.title === "Messages" ? `relative` : ""}
														>
															<MenuIcon active={pathname === item.url} name={item.title} />
															{item.title === "Notifications" && markNotifs && !isNotifsPage && (
																<span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
															)}
															{item.title === "Messages" && markMsgs && !isMessagesPage && (
																<span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
															)}
														</div>
														<span className="text-lg">{item.title}</span>
													</div>
												</SidebarMenuButton>
											</DropdownMenuTrigger>

											{item.title === "Search" && state === "collapsed" && (
												<DropdownMenuContent className="h-screen w-96" side="right" sideOffset={16}>
													<SearchUserDropdown setOpenDropdown={setOpenDropdown} />
												</DropdownMenuContent>
											)}
										</DropdownMenu>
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
