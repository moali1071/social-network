"use client";

import { BackButton, Spinner } from "@/components/common";
import { Chat, ChatSkeleton, ChatView } from "@/components/chats";
import { NewChatDialog } from "@/components/chats/NewChatDialog";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useRef, useState } from "react";
import { useFetchChats } from "@/api/endpoints/chats";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSearchParams } from "next/navigation";
import { useWebSocketContext } from "@/contexts/WebSocketContext";

export default function Chats() {
	const { user } = useAuth();

	const { sendWSMessage } = useWebSocketContext();

	const isMobile = useIsMobile();

	const params = useSearchParams();
	const userId = Number(params.get("userId")) || undefined;

	const [chatUserId, setChatUserId] = useState<number | undefined>(userId);

	const { data, isLoading, isSuccess, hasNextPage, isFetchingNextPage, fetchNextPage, isFetchingPreviousPage } =
		useFetchChats({
			userId: user?.id || 0,
			limit: 10,
		});

	const chatContainerRef = useRef<HTMLDivElement>(null);
	const prevScrollHeightRef = useRef<number>(0);

	const handleScroll = () => {
		if (!chatContainerRef.current || isFetchingNextPage || !hasNextPage) return;

		const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
		if (scrollTop + clientHeight >= scrollHeight - 1) {
			fetchNextPage();
		}
	};

	useEffect(() => {
		document.body.style.overflowY = "hidden";

		return () => {
			document.body.style.overflowY = "initial";
		};
	}, []);

	useEffect(() => {
		const chatContainer = chatContainerRef.current;

		if (chatContainer) {
			chatContainer.addEventListener("scroll", handleScroll);
		}

		return () => {
			if (chatContainer) {
				chatContainer.removeEventListener("scroll", handleScroll);
			}
		};
	}, [isFetchingPreviousPage, hasNextPage]);

	useEffect(() => {
		if (isFetchingNextPage) return;

		const chatContainer = chatContainerRef.current;
		if (chatContainer && prevScrollHeightRef.current) {
			const newScrollTop = chatContainer.scrollHeight - prevScrollHeightRef.current + chatContainer.scrollTop;
			chatContainer.scrollTop = newScrollTop;
			prevScrollHeightRef.current = 0;
		}
	}, [data]);

	useEffect(() => {
		if (chatUserId) {
			sendWSMessage({
				type: "CHAT_MESSAGE_READ",
				data: { senderId: chatUserId, receiverId: user?.id },
			});
		}
	}, [chatUserId]);

	const chats = data?.pages.flatMap(page => page.chats);

	return (
		<div className="grid grid-cols-1 md:grid-cols-[2fr_auto_2fr] gap-2 h-full">
			{chatUserId && isMobile ? (
				<div>
					<ChatView chatUserId={chatUserId} setChatUserId={setChatUserId} />
				</div>
			) : (
				<>
					<div>
						<div>
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<BackButton />
									<h1 className="text-2xl p-5 pl-0">Messages</h1>
								</div>
								<NewChatDialog
									buttonContent={<i className="fa-solid fa-pen-to-square fa-xl"></i>}
									buttonProps={{ variant: "ghost", size: "icon" }}
									setChatUserId={setChatUserId}
								/>
							</div>
							<Separator className="h-[3px]" />
						</div>
						{isLoading ? (
							<>
								{[...Array(8)].map((_, index) => (
									<ChatSkeleton key={index} />
								))}
							</>
						) : (
							<div ref={chatContainerRef} className="overflow-y-auto h-[calc(100vh-100px)] pb-20 md:pb-0">
								{isSuccess &&
									chats?.map((chat, index) => (
										<div key={chat.id} onClick={() => setChatUserId(chat.user.id)}>
											<Chat chat={chat} chatUserId={chatUserId} />
											{index !== (chats.length || 0) - 1 && <Separator />}
										</div>
									))}
								{isFetchingNextPage && (
									<div className="flex justify-center items-center p-4">
										<Spinner className="w-6 h-6 mx-auto" />
									</div>
								)}
							</div>
						)}
					</div>
					{!isMobile && (
						<>
							<Separator className="h-full w-[1px] bg-gray-300" orientation="vertical" />
							<ChatView chatUserId={chatUserId} setChatUserId={setChatUserId} />
						</>
					)}
				</>
			)}
		</div>
	);
}
