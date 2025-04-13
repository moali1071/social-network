export interface IPost {
  id: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  attachments?: string;
  privacy: "Public" | "Semi Private" | "Private" | "Unlisted";
  groupId?: number;
}
