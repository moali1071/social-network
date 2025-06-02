import { Button } from "../../ui/button";
import { Card } from "../../ui/card";
import { EmojiPicker, Spinner, UserAvatar } from "../../common";
import { PostPrivacyDropdownMenu } from "./PostPrivacyDropdownMenu";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useCreateComment } from "@/api/endpoints/comments/useCreateComment";
import { useCreatePost } from "@/api/endpoints/posts";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useUpload } from "@/api/endpoints/uploads";

interface CreatePostCardProps {
	type?: "Post" | "Reply";
	postId?: number;
	onSubmit?: () => void;
	groupId?: number;
}

export const CreatePostCard = ({ type = "Post", postId, onSubmit, groupId }: CreatePostCardProps) => {
	const [text, setText] = useState("");
	const [cursorPosition, setCursorPosition] = useState(0);
	const [image, setImage] = useState<string | null>(null);
	const [privacy, setPrivacy] = useState<"Public" | "Semi Private" | "Private">("Public");
	const [selectedFollowers, setSelectedFollowers] = useState<number[]>([]);

	const inputRef = useRef<HTMLTextAreaElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const { user } = useAuth();

	const queryClient = useQueryClient();

	const { data, isLoading } = useFetchUserBasicInfo({ id: user?.id || 0 }, { enabled: !!user?.id });
	const { mutate: uploadMutate, isPending: isUploading } = useUpload({
		onSuccess: response => {
			setImage(response?.image.url);
		},
		onError: () => {
			toast.error("Failed to upload image.");
		},
	});

	const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
		if (image) setImage(null);

		const file = event.target.files?.[0];

		if (!file) return;

		uploadMutate({ file });
	};

	const handleIconClick = () => {
		fileInputRef.current?.click();
	};

	const handleEmojiSelect = (emoji: { native: string }) => {
		const newText = text.slice(0, cursorPosition) + emoji.native + text.slice(cursorPosition);
		setText(newText);
		if (!inputRef.current) return;
		inputRef.current.value = newText;
		inputRef.current.focus();
		setCursorPosition(cursorPosition + emoji.native.length);
	};

	const { mutate: postMutate, isPending: isPosting } = useCreatePost({
		onSuccess: () => {
			setText("");
			setImage(null);
			setPrivacy("Public");
			setSelectedFollowers([]);
			setCursorPosition(0);
			toast.success("Post created successfully.");
			queryClient.invalidateQueries({
				queryKey: ["user", "posts"],
			});

			if (groupId) {
				queryClient.invalidateQueries({
					queryKey: ["group", "posts", groupId],
				});
			}
		},
		onError: () => {
			toast.error("Failed to create post.");
		},
	});

	const { mutate: commentMutate, isPending: isCommenting } = useCreateComment({
		onSuccess: () => {
			setText("");
			setImage(null);
			setCursorPosition(0);
			onSubmit?.();
			queryClient.invalidateQueries({
				queryKey: ["post"],
			});
			queryClient.invalidateQueries({
				queryKey: ["comments"],
			});
		},
		onError: () => {
			toast.error("Failed to reply.");
		},
	});

	const handleSubmit = () => {
		if (type === "Post" && !postId) {
			postMutate({
				content: text,
				attachments: image ? image : undefined,
				userId: user?.id || 0,
				groupId: Number(groupId) || undefined,
				privacy,
				selectedFollowers,
			});
		} else if (postId) {
			commentMutate({
				postId: postId,
				content: text,
				userId: user?.id || 0,
				attachments: image ? image : undefined,
			});
		}
	};

	const content = (
		<div className="grid grid-cols-[2.75rem,1fr] gap-4 p-4">
			<div>
				<UserAvatar
					containerClassname="mx-0 my-0 size-11"
					fallback={data?.user.name}
					loading={isLoading}
					src={data?.user.profilePicture}
				/>
			</div>

			<div className="flex flex-col gap-2 w-full">
				<Textarea
					ref={inputRef}
					className="w-full h-12 text-lg resize-none bg-gray-200 rounded-lg placeholder:text-lg dark:bg-gray-600"
					placeholder="What's on your mind?"
					style={{ fontSize: "1.125rem", lineHeight: "1.75rem" }}
					value={text}
					onChange={e => setText(e.target.value)}
					onSelect={e => setCursorPosition((e.target as HTMLInputElement).selectionStart as number)}
				/>

				{isUploading && (
					<div className="pt-4">
						<Spinner className="w-6 h-6" />
					</div>
				)}

				{image && (
					<div className="pt-4 flex flex-col items-center gap-4">
						<img alt="Post image" className="w-full max-h-64 object-contain" src={image} />
						<Button
							size="sm"
							onClick={() => {
								setImage(null);
							}}
						>
							<i className="fas fa-times" />
							<span>Remove</span>
						</Button>
					</div>
				)}

				<div className="mt-4 flex justify-between items-center">
					<div className="flex gap-4">
						<i
							className="fas fa-image text-xl text-blue-500 cursor-pointer hover:text-blue-600 transition-colors"
							onClick={handleIconClick}
						/>
						<input ref={fileInputRef} accept="image/*" className="hidden" type="file" onChange={handleImageUpload} />
						<EmojiPicker onChange={handleEmojiSelect} />
					</div>

					{type === "Post" && (!groupId || groupId === 0) && (
						<PostPrivacyDropdownMenu
							privacy={privacy}
							selectedFollowers={selectedFollowers}
							onPrivacyChange={setPrivacy}
							onSelectedFollowersChange={setSelectedFollowers}
						/>
					)}

					<Button
						className="rounded-full"
						disabled={!text.trim() || text.trim().length > 280}
						loading={type === "Post" ? isPosting : isCommenting}
						onClick={handleSubmit}
					>
						{type}
					</Button>
				</div>
			</div>
		</div>
	);

	return type === "Post" ? <Card>{content}</Card> : content;
};
