import { ChatBubble } from "./ChatBubble";
import { ChatInput } from "./ChatInput";
import { InView } from "react-intersection-observer";
import { Separator } from "@/components/ui/separator";
import { Spinner, UserAvatar } from "../common";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useRef } from "react";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { useFetchUserMessages } from "@/api/endpoints/chats";
import { useWebSocketContext } from "@/contexts/WebSocketContext";

interface ChatViewProps {
	chatUserId?: number;
}

export const ChatView = (props: ChatViewProps) => {
	const { chatUserId } = props;

	const { user: currentUser } = useAuth();

	// const { sendWSMessage } = useWebSocketContext();

	const { data: userData, isLoading: isLoadingUser } = useFetchUserBasicInfo(
		{ id: chatUserId || 0, extraQueryKey: "chat-view" },
		{ enabled: !!chatUserId },
	);

	const chatContainerRef = useRef<HTMLDivElement>(null);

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
		limit: 10,
		offset: 0,
	});

	useEffect(() => {
		if (chatContainerRef.current) {
			chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
		}
	}, [messagesData]);

	if (isLoadingUser || isLoadingMessages) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}

	const user = userData?.user;
	const messages = messagesData?.pages.flatMap(page => page.messages).reverse();

	// sendWSMessage({ type: "CHAT_MESSAGE", data: { senderId: 12, receiverId: 1, message: "hello there" } });

	return (
		<>
			{chatUserId ? (
				<div>
					<div className="p-3 flex items-center gap-4">
						<UserAvatar
							containerClassname="mx-0 my-0 w-12 h-12"
							fallback={user?.name}
							loading={isLoadingUser}
							src={user?.profilePicture}
						/>

						<div className="flex flex-col">
							<span className="text-lg font-semibold">{user?.name}</span>
							{user?.nickname && <span className="text-sm text-gray-500">{user?.nickname}</span>}
						</div>
					</div>

					<Separator className="h-[3px]" />

					<div ref={chatContainerRef} className="overflow-y-auto h-[calc(100vh-100px)] flex flex-col gap-2 p-3">
						{hasNextPage && (
							<InView
								onChange={inView => {
									if (inView) {
										fetchNextPage();
									}
								}}
							>
								{({ ref }) => (
									<div ref={ref} className="flex justify-center">
										{isFetchingPreviousPage && <Spinner className="w-6 h-6 mx-auto" />}
									</div>
								)}
							</InView>
						)}

						{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}

						{isSuccess &&
							messages?.map(message => (
								<ChatBubble key={message.id} currentUserId={currentUser?.id || 0} message={message} />
							))}
					</div>

					<ChatInput
						chatUserId={chatUserId}
						// onSendMessage={() => {
						// 	if (chatContainerRef.current) {
						// 		chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
						// 	}
						// }}
					/>
				</div>
			) : (
				<div className="flex justify-center items-center h-screen">
					<p className="text-gray-500">Select a user to chat with</p>
				</div>
			)}
		</>
	);
};
