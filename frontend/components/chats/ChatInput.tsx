import { EmojiPicker } from "../common";
import { Skeleton } from "../ui/skeleton";
import { Textarea } from "../ui/textarea";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useUpload } from "@/api/endpoints/uploads";
import { useWebSocketContext } from "@/contexts/WebSocketContext";

interface ChatInputProps {
	userId?: number;
	chatUserId?: number;
	groupId?: number;
}

export const ChatInput = (props: ChatInputProps) => {
	const { userId, chatUserId } = props;

	const { sendWSMessage } = useWebSocketContext();

	const queryClient = useQueryClient();

	const [message, setMessage] = useState("");
	const [cursorPosition, setCursorPosition] = useState(0);
	const [image, setImage] = useState<string | null>(null);

	const inputRef = useRef<HTMLTextAreaElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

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
		const newMessage = message.slice(0, cursorPosition) + emoji.native + message.slice(cursorPosition);
		setMessage(newMessage);
		if (!inputRef.current) return;
		inputRef.current.value = newMessage;
		inputRef.current.focus();
		setCursorPosition(cursorPosition + emoji.native.length);
	};

	const handleSend = () => {
		sendWSMessage({
			type: "CHAT_MESSAGE",
			data: { senderId: userId, receiverId: chatUserId, message: message },
		});
		setMessage("");
		queryClient.refetchQueries({
			queryKey: ["chats", "user-messages", userId, chatUserId],
		});
		queryClient.invalidateQueries({ queryKey: ["chats", userId] });
	};

	return (
		<div className="bg-white dark:bg-black">
			{isUploading && (
				<div className="py-2">
					<Skeleton className="w-20 h-20 rounded-lg" />
				</div>
			)}

			{image && (
				<div className="flex items-center gap-2 py-2">
					<img alt="Uploaded" className="w-20 h-20 object-cover rounded-lg" src={image} />
					<button
						className="fa-solid fa-xmark text-gray-500 cursor-pointer hover:text-gray-700"
						type="button"
						onClick={() => setImage(null)}
					/>
				</div>
			)}

			<div className="relative">
				<EmojiPicker
					className="absolute left-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500 hover:text-gray-700"
					onChange={handleEmojiSelect}
				/>

				<Textarea
					ref={inputRef}
					className="resize-none h-10 overflow-y-auto min-h-10 px-10"
					placeholder="Type a message..."
					value={message}
					onChange={e => setMessage(e.target.value)}
					onKeyDown={e => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();
							handleSend();
						}
					}}
					onSelect={e => setCursorPosition((e.target as HTMLInputElement).selectionStart as number)}
				/>

				{message || image ? (
					<button
						className="fa-solid fa-paper-plane text-gray-500 absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer hover:text-gray-700"
						type="button"
						onClick={() => handleSend()}
					/>
				) : !image && !isUploading ? (
					<>
						<button
							className="fa-solid fa-image text-gray-500 absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer hover:text-gray-700"
							type="button"
							onClick={handleIconClick}
						/>
						<input ref={fileInputRef} accept="image/*" className="hidden" type="file" onChange={handleImageUpload} />
					</>
				) : null}
			</div>
		</div>
	);
};
