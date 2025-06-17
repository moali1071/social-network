export interface INotification {
	id: number;
	receiverId: number;
	createdAt: string;
	updatedAt: string;
	type: string;
	chatId?: number;
	followsId?: number;
	postId?: number;
	commentId?: number;
	groupEventId?: number;
	groupRequestId?: number;
	groupEventUserId?: number;
	reactionId?: number;
	isRead: boolean;
}
