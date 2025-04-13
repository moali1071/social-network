export interface IComment {
  id: number;
  createdAt: string;
  updatedAt: string;

  postId: number;
  authorId: number;

  content: string;
  attachments?: string;
}
