import { Button } from "@/components/ui/button";
import { GroupChat, useFetchGroupMessages } from "@/api/endpoints/chats/useFetchGroupMessages";
import { GroupMessage } from "@/components/groups/GroupMessage";
import { GroupMessageInput } from "@/components/groups/GroupMessageInput";
import { Spinner } from "@/components/common";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFetchNotificationsGroupUpdate } from "@/api/endpoints/notifications/useFetchNotificationsGroupUpdate";
import { useNotificationsGroupRead } from "@/api/endpoints/notifications/useNotificationsGroupRead";
import { useQueryClient } from "@tanstack/react-query";

interface GroupChatBoxProps {
	groupId: number;
}

export const GroupChatBox = ({ groupId }: GroupChatBoxProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const { user } = useAuth();
	const chatContainerRef = useRef<HTMLDivElement>(null);
	const prevScrollHeightRef = useRef<number>(0);
	const lastMessageRef = useRef<number | null>(null);
	const isLoadingOldMessages = useRef(false);
	const queryClient = useQueryClient();

	const {
		data: messagesData,
		isLoading,
		hasNextPage,
		fetchNextPage,
		isFetchingNextPage,
	} = useFetchGroupMessages({
		groupId,
		limit: 20,
		offset: 0,
	});

	const lastMessage = messagesData?.pages?.[0]?.messages?.[0];

	const mutation = useNotificationsGroupRead({
		onSuccess: () => {
			console.log("Marked as read");
		},
		onError: error => {
			console.error("Failed", error);
		},
	});

	useEffect(() => {
		if (isOpen && user && lastMessage) {
			mutation.mutate({ groupId, userId: user.id });
		}
		queryClient.invalidateQueries({ queryKey: ["notifications", "group-update"] });
	}, [isOpen, user, groupId, lastMessage]);

	const { data: notifications, isLoading: isLoadingNotifications } = useFetchNotificationsGroupUpdate(
		groupId,
		user?.id || 0,
		{
			enabled: !!user?.id,
		},
	);

	const messages = useMemo(() => {
		if (!messagesData?.pages) return [];
		return messagesData.pages
			.flatMap(page => page.messages || [])
			.filter((message): message is GroupChat => !!message)
			.reverse();
	}, [messagesData]);

	useEffect(() => {
		if (messages.length > 0) {
			const lastMessage = messages[messages.length - 1];
			const isNewMessage = lastMessage.id !== lastMessageRef.current;

			if (!isLoadingOldMessages.current && isOpen && isNewMessage && lastMessageRef.current !== null) {
				const timeout = setTimeout(() => {
					if (chatContainerRef.current) {
						chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
					}
				});
				lastMessageRef.current = lastMessage.id;
				return () => clearTimeout(timeout);
			}

			if (lastMessageRef.current === null) {
				lastMessageRef.current = lastMessage.id;
			}
		}
	}, [isOpen, messages]);

	useEffect(() => {
		if (isOpen && messages.length > 0) {
			const timeout = setTimeout(() => {
				if (chatContainerRef.current) {
					chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
				}
			}, 100);
			return () => clearTimeout(timeout);
		}
	}, [isOpen]);

	const handleScroll = () => {
		if (!chatContainerRef.current || !hasNextPage || isFetchingNextPage) return;

		if (chatContainerRef.current.scrollTop === 0) {
			isLoadingOldMessages.current = true;
			prevScrollHeightRef.current = chatContainerRef.current.scrollHeight;
			fetchNextPage();
		}
	};

	useEffect(() => {
		const container = chatContainerRef.current;
		if (!container) return;

		container.addEventListener("scroll", handleScroll);

		return () => {
			container.removeEventListener("scroll", handleScroll);
		};
	}, [hasNextPage, isFetchingNextPage]);

	useEffect(() => {
		if (isFetchingNextPage && chatContainerRef.current) {
			prevScrollHeightRef.current = chatContainerRef.current.scrollHeight;
		}
	}, [isFetchingNextPage]);

	useEffect(() => {
		if (!isFetchingNextPage && prevScrollHeightRef.current && chatContainerRef.current) {
			const container = chatContainerRef.current;
			const newScrollHeight = container.scrollHeight;
			const scrollDiff = newScrollHeight - prevScrollHeightRef.current;
			container.scrollTop = scrollDiff;
			prevScrollHeightRef.current = 0;
			setTimeout(() => {
				isLoadingOldMessages.current = false;
			}, 100);
		}
	}, [messagesData, isFetchingNextPage]);

	return (
		<div className="relative">
			<Button
				className="fixed right-4 bottom-24 rounded-full p-4 bg-blue-500 size-14 md:bottom-4"
				variant="ghost"
				onClick={() => setIsOpen(true)}
			>
				<div className="fa-sharp fa-thin fa-comment fa-xl" />
				{!isLoadingNotifications && !notifications?.isRead && (
					<span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-red-500 border-2 border-white shadow-sm" />
				)}
			</Button>

			{isOpen && (
				<div className="fixed pb-20 md:pb-0 bottom-0 right-0 sm:max-w-[500px] w-full max-w-[90vw] h-[600px] flex flex-col p-0 bg-white dark:bg-gray-900 shadow-lg rounded-lg z-50">
					<div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
						<div>
							<div className="text-lg font-semibold">Group Chat</div>
						</div>
						<Button size="icon" variant="ghost" onClick={() => setIsOpen(false)}>
							<span className="text-xl">&times;</span>
						</Button>
					</div>

					<div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4" onScroll={handleScroll}>
						{isFetchingNextPage && (
							<div className="flex justify-center py-2">
								<Spinner />
							</div>
						)}
						{!messages?.length ? (
							<div className="flex justify-center items-center h-full text-gray-500">
								No messages yet. Start the conversation!
							</div>
						) : (
							messages.map(message => <GroupMessage key={message.id} currentUserId={user?.id || 0} message={message} />)
						)}
					</div>

					<div className="border-t border-gray-200 dark:border-gray-700 p-4">
						<GroupMessageInput groupId={groupId} />
					</div>
				</div>
			)}
		</div>
	);
};
