import { Response as ChatsResponse } from "@/api/endpoints/chats";
import { useQueryClient } from "@tanstack/react-query";

export function MarkChatAsRead(currentUserId: number, chatUserId: number) {
	const queryClient = useQueryClient();
	// Update chat list cache
	queryClient.setQueryData<ChatsResponse>(["chats", currentUserId], oldData => {
		if (!oldData) return oldData;
		return {
			...oldData,
			pages: oldData.pages.map(page => ({
				...page,
				chats: page.chats.map(chat => ({
					...chat,
					isRead: chat.senderId === chatUserId ? true : chat.isRead,
				})),
			})),
		};
	});
	// console.log("chats query", queryClient.getQueryData(["chats", currentUser?.id]));

	// Update messages cache
	queryClient.setQueryData(["chats", "user-messages", currentUserId, chatUserId], (oldData: any) => {
		if (!oldData) return oldData;
		return {
			...oldData,
			pages: oldData.pages.map((page: any) => ({
				...page,
				messages: page.messages.map((message: any) => ({
					...message,
					isRead: message.senderId === chatUserId ? true : message.isRead,
				})),
			})),
		};
	});
	// console.log("msgs query", queryClient.getQueryData(["chats", "user-messages", currentUser?.id, chatUserId]));
}
