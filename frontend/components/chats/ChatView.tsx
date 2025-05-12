import { ChatBubble } from "./ChatBubble";
import { Input } from "../ui/input";
import { Separator } from "@/components/ui/separator";
import { Spinner, UserAvatar } from "../common";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { useFetchUserMessages } from "@/api/endpoints/chats";
import { useInView } from "react-intersection-observer";

interface ChatViewProps {
	chatUserId?: number;
}

export const ChatView = (props: ChatViewProps) => {
	const { chatUserId } = props;

	const { user: currentUser } = useAuth();

	const { data: userData, isLoading: isLoadingUser } = useFetchUserBasicInfo(
		{ id: chatUserId || 0, extraQueryKey: "chat-view" },
		{ enabled: !!chatUserId },
	);

	const {
		data: messagesData,
		isLoading: isLoadingMessages,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchUserMessages({
		userId: currentUser?.id || 0,
		chatId: chatUserId || 0,
		limit: 10,
		offset: 0,
	});

	const { ref, inView } = useInView();

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	if (isLoadingUser || isLoadingMessages) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}

	const user = userData?.user;
	const messages = messagesData?.pages.flatMap(page => page.messages);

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

					<Separator />

					<div className="overflow-y-auto h-[calc(100vh-120px)] flex flex-col gap-2 p-3">
						{isSuccess &&
							messages?.map((message, index) => (
								<ChatBubble
									key={message.id}
									ref={index === messages.length - 1 ? ref : null}
									currentUserId={currentUser?.id || 0}
									message={message}
								/>
							))}

						{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
					</div>

					<Input placeholder="Email" type="email" />
				</div>
			) : (
				<div className="flex justify-center items-center h-screen">
					<p className="text-gray-500">Select a user to chat with</p>
				</div>
			)}
		</>
	);
};
