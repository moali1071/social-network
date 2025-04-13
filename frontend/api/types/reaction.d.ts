export interface IReaction {
  id: number;
  createdAt: string;
  updatedAt: string;

  authorId: number;
  postId?: number;
  commentId?: number;
  chatId?: number;

  reaction: string;
}
