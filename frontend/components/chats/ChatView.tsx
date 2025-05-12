import { ChatBubble } from "./ChatBubble";
import { Input } from "../ui/input";
import { InView } from "react-intersection-observer";
import { Separator } from "@/components/ui/separator";
import { Spinner, UserAvatar } from "../common";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { useFetchUserMessages } from "@/api/endpoints/chats";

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
		hasPreviousPage,
	} = useFetchUserMessages({
		userId: currentUser?.id || 0,
		chatId: chatUserId || 0,
		limit: 10,
		offset: 0,
	});

	if (isLoadingUser || isLoadingMessages) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}

	const user = userData?.user;
	const messages = messagesData?.pages.flatMap(page => page.messages).reverse();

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

					<div className="overflow-y-auto h-[calc(100vh-140px)] flex flex-col gap-2 p-3">
						{hasPreviousPage && (
							<InView
								onChange={inView => {
									if (inView) {
										fetchNextPage();
									}
								}}
							>
								{({ ref }) => (
									<div ref={ref} className="flex justify-center">
										{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
									</div>
								)}
							</InView>
						)}

						{isSuccess &&
							messages?.map(message => (
								<ChatBubble key={message.id} currentUserId={currentUser?.id || 0} message={message} />
							))}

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
										{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
									</div>
								)}
							</InView>
						)}
					</div>

					<Input placeholder="Type a message..." />
				</div>
			) : (
				<div className="flex justify-center items-center h-screen">
					<p className="text-gray-500">Select a user to chat with</p>
				</div>
			)}
		</>
	);
};
