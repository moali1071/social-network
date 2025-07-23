import { MenuIcon } from "./AppSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { useMessagesUnread } from "@/api/endpoints/chats/useMessagesUnread";
import { useNotificationsRead, useNotificationsUnread } from "@/api/endpoints/notifications";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { UserAvatar } from "../common";
import { useWebSocketContext } from "@/contexts/WebSocketContext";

interface TabsProps {}

export const MobileTab = (props: TabsProps) => {
	const {} = props;
	const { user: currentUser, isLoggedIn } = useAuth();

	const pathname = usePathname();
	const router = useRouter();

	const { data, isLoading } = useFetchUserBasicInfo({ id: currentUser?.id || 0 }, { enabled: !!currentUser?.id });

	const items = [
		{
			title: "Home",
			url: "/",
		},
		{
			title: "Search",
			url: "/search",
		},
		{
			title: "Groups",
			url: "/groups",
		},
		{
			title: "Messages",
			url: "/messages",
		},
		{
			title: "Notifications",
			url: "/notifications",
		},
	];

	const user = data?.user;

	const profileUrl = user?.nickname ? `/${user?.nickname}` : `/profile/${user?.id}`;

	const queryClient = useQueryClient();

	const { onWSMessage } = useWebSocketContext();

	const { data: notificationsUnread } = useNotificationsUnread(currentUser?.id ?? 0, { enabled: !!currentUser?.id });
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

	if (!isLoggedIn) return null;

	return (
		<div className="bottom-0 fixed py-5 flex justify-around items-center bg-white w-full shadow-lg z-50 border-t-2 border-gray-200 dark:bg-gray-800 dark:text-white dark:border-gray-700">
			{items.map(item => (
				<div key={item.title} className="cursor-pointer" onClick={() => router.push(item.url)}>
					<div className={item.title === "Notifications" || item.title === "Messages" ? `relative` : ""}>
						<MenuIcon active={pathname === item.url} name={item.title} />
						{item.title === "Notifications" && markNotifs && !isNotifsPage && (
							<span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
						)}
						{item.title === "Messages" && markMsgs && !isMessagesPage && (
							<span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
						)}
					</div>
				</div>
			))}

			<div className="cursor-pointer" onClick={() => router.push(profileUrl)}>
				<UserAvatar
					avatarClassname={`border-2 ${pathname === profileUrl ? `border-gray-200 dark:border-slate-500` : `border-transparent`}`}
					containerClassname="w-10 h-10 my-0 mx-0"
					fallback={user?.name}
					loading={isLoading}
					src={user?.profilePicture}
				/>
			</div>
		</div>
	);
};
