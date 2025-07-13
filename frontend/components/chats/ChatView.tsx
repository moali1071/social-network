import { BackButton, Spinner, UserAvatar } from "../common";
import { Chat, useFetchUserMessages } from "@/api/endpoints/chats";
import { ChatBubble } from "./ChatBubble";
import { ChatInput } from "./ChatInput";
import { cn } from "@/lib/utils";
import { Dispatch, SetStateAction, useEffect, useMemo, useRef } from "react";
import { NewChatDialog } from "./NewChatDialog";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { useWebSocketContext } from "@/contexts/WebSocketContext";

import { useIsMobile } from "@/hooks/use-mobile";
import dayjs from "dayjs";

interface ChatViewProps {
	chatUserId?: number;
	setChatUserId: Dispatch<SetStateAction<number | undefined>>;
}

export const ChatView = (props: ChatViewProps) => {
	const { chatUserId, setChatUserId } = props;

	const { user: currentUser } = useAuth();

	const { sendWSMessage } = useWebSocketContext();

	const isMobile = useIsMobile();

	const { data: userData, isLoading: isLoadingUser } = useFetchUserBasicInfo(
		{ id: chatUserId || 0, extraQueryKey: "chat-view" },
		{ enabled: !!chatUserId },
	);

	const chatContainerRef = useRef<HTMLDivElement>(null);
	const prevScrollHeightRef = useRef<number>(0);

	const {
		data: messagesData,
		isLoading: isLoadingMessages,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
		isFetchingPreviousPage,
	} = useFetchUserMessages({
		userId: currentUser?.id || 0,
		chatId: chatUserId || 0,
		limit: 20,
		offset: 0,
	});

	const handleScroll = () => {
		if (!chatContainerRef.current || isFetchingPreviousPage || !hasNextPage) return;

		if (chatContainerRef.current.scrollTop === 0) {
			fetchNextPage();
		}
	};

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
		if (isFetchingNextPage && chatContainerRef.current) {
			prevScrollHeightRef.current = chatContainerRef.current.scrollHeight;
		}
	}, [isFetchingNextPage]);

	useEffect(() => {
		if (!isFetchingNextPage && chatContainerRef.current) {
			if (prevScrollHeightRef.current) {
				const chatContainer = chatContainerRef.current;
				chatContainer.scrollTop = chatContainer.scrollHeight - prevScrollHeightRef.current + chatContainer.scrollTop;
				prevScrollHeightRef.current = 0;
			} else {
				chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
			}
		}
	}, [messagesData, isFetchingNextPage]);

	useEffect(() => {
		if (chatUserId) {
			sendWSMessage({
				type: "CHAT_MESSAGE_READ",
				data: { senderId: chatUserId, receiverId: currentUser?.id },
			});
		}
	}, [messagesData]);

	const utcOffset = dayjs().utcOffset();

	const user = userData?.user;
	const messages = useMemo(() => {
		return messagesData?.pages
			.flatMap(page => page.messages)
			.reverse()
			.reduce(
				(acc, message) => {
					const date = dayjs(message.createdAt).add(utcOffset, "m").isSame(dayjs(), "day")
						? "Today"
						: dayjs(message.createdAt).add(utcOffset, "m").isSame(dayjs().subtract(1, "day"), "day")
							? "Yesterday"
							: dayjs(message.createdAt).add(utcOffset, "m").format("DD MMM YYYY");
					const existingDateGroup = acc.find(group => group.date === date);
					if (existingDateGroup) {
						existingDateGroup.messages.push(message);
					} else {
						acc.push({ date, messages: [message] });
					}
					return acc;
				},
				[] as Array<{ date: string; messages: Chat[] }>,
			);
	}, [messagesData]);

	const isCurrentUser = useMemo(() => {
		if (!user || !currentUser) return false;
		return user.id === currentUser.id;
	}, [user, currentUser]);

	if (isLoadingUser || isLoadingMessages) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}

	return (
		<>
			{chatUserId ? (
				<div>
					<div className="flex items-center">
						{isMobile && <BackButton onClick={() => setChatUserId(undefined)} />}
						<div className="p-3 flex items-center gap-4">
							<UserAvatar
								containerClassname="mx-0 my-0 w-12 h-12"
								fallback={user?.name}
								loading={isLoadingUser}
								src={user?.profilePicture}
							/>

							<div className="flex flex-col">
								<span className="text-lg font-semibold">
									{user?.name} {isCurrentUser && "(You)"}
								</span>
								{user?.nickname && <span className="text-sm text-gray-500">{user?.nickname}</span>}
							</div>
						</div>
					</div>

					<Separator className="h-[3px]" />

					<div className="relative">
						<div
							ref={chatContainerRef}
							className="overflow-y-auto h-[calc(100vh-110px)] flex flex-col flex-1 gap-2 p-3 pb-20"
						>
							{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}

							{isSuccess &&
								Object.values(messages || []).map((messageGroup, index) => (
									<div key={index} className="flex flex-col gap-2">
										<span className={cn("text-gray-500 text-sm text-center mb-5", index !== 0 && "mt-5")}>
											{messageGroup.date}
										</span>
										{messageGroup.messages.map(message => (
											<ChatBubble key={message.id} currentUserId={currentUser?.id || 0} message={message} />
										))}
									</div>
								))}
						</div>

						<div className="absolute bottom-0 left-0 right-0">
							<ChatInput chatUserId={chatUserId} userId={currentUser?.id} />
						</div>
					</div>
				</div>
			) : (
				<div className="flex flex-col justify-center gap-4 items-center h-screen">
					<div className="flex flex-col items-center gap-2">
						<i className="fa-solid fa-comment-dots text-6xl" />
						<p>Select a user to chat with.</p>
					</div>

					<NewChatDialog setChatUserId={setChatUserId} />
				</div>
			)}
		</>
	);
};
