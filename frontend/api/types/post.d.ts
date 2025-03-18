export interface IPost {
	id: number;
	content: string;
	createdAt: string;
	attachments?: string | null;
	likes: number[];
	comments: IComment[];
	author: IPostAuthor;
}

interface IPostAuthor {
	id: number;
	name: string;
	nickname?: string;
	profilePicture?: string | null;
}

interface IComment {
	id: number;
	authorId: number;
	content: string;
	createdAt: string;
	attachments?: string | null;
}
