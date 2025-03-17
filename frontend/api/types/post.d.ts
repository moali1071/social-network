export interface IPost {
	id: number;
	content: string;
	createdAt: string;
	attachments?: string | null;
	author: IPostAuthor;
}

interface IPostAuthor {
	id: number;
	name: string;
	nickname?: string;
	profilePicture?: string | null;
}
