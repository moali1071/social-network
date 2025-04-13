import { MutationOptions } from "@/api/types";
import { useAxios } from "@/api/hooks/useAxios";
import { useMutation } from "@tanstack/react-query";

interface UploadBody {
  file: File;
}

interface UploadResponse {
  image: {
    url: string;
  };
}

export function useUpload(
  options?: MutationOptions<UploadResponse, UploadBody>,
) {
  const client = useAxios();
  const mutationKey = ["upload"];

  const mutationFn = async (body: UploadBody) => {
    const formData = new FormData();
    formData.append("image", body.file);

    const response = await client.post("/upload", formData);

    return response?.data;
  };

  return useMutation({
    mutationFn,
    mutationKey,
    ...options,
  });
}
