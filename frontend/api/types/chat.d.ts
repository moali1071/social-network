export interface IChat {
	id: number;
	senderId: number;
	receiverId?: number;
	groupId: number;
	message: string;
	attachments: string;
	isRead: boolean;
	createdAt: string;
	updatedAt: string;
}
