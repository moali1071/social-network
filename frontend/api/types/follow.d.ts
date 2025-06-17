interface IFollow {
	id: number;
	createdAt: string;
	updatedAt: string;
	followerId: number;
	followingId: number;
	status: "Pending" | "Accepted" | "Rejected";
}
