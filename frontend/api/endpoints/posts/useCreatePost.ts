import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

export interface CreatePostBody {
  userId: number;
  content: string;
  privacy: "Public" | "Private" | "Semi Private" | "Unlisted";
  selectedFollowers: number[];
  attachments?: string;
  groupId?: number;
}

interface CreatePostResponse {
  postId: number;
}

export function useCreatePost(
  options?: MutationOptions<CreatePostResponse, CreatePostBody>,
) {
  const client = useAxios();
  const mutationKey = ["posts", "create"];

  const mutationFn = async (body: CreatePostBody) => {
    const response = await client.post("/posts", body);

    return response?.data;
  };

  return useMutation({
    mutationFn,
    mutationKey,
    ...options,
  });
}
