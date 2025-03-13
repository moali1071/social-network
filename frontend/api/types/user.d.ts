export interface IUser {
	id: number;
	createdAt: string;
	updatedAt: string;

	firstName: string;
	lastName: string;
	name: string;
	gender: string;
	dateOfBirth: string;
	email: string;
	nickname?: string;
	profilePicture?: string;
	isPublic: string;
	bio?: string;
}
