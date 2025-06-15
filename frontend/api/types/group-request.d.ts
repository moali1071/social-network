export interface IGroupRequest {
	id: number;
	senderId: number;
	receiverId: number;
	groupId: number;
	type: "Invite" | "Request";
	status: "Pending" | "Accepted" | "Rejected";
	createdAt: string;
	updatedAt: string;
}
