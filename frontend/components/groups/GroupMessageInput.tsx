import { Button } from "@/components/ui/button";
import { EmojiPicker } from "../common";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useRef, useState } from "react";
import { useUpload } from "@/api/endpoints/uploads";
import { useWebSocketContext } from "@/contexts/WebSocketContext";
import { QueryClient, useQueryClient } from "@tanstack/react-query";

export const GroupMessageInput = ({ groupId }: { groupId: number }) => {
	const [message, setMessage] = useState("");
	const { sendWSMessage } = useWebSocketContext();
	const { user } = useAuth();
	const [cursorPosition, setCursorPosition] = useState(0);
	const [image, setImage] = useState<string | null>(null);
	const queryClient = useQueryClient();

	const inputRef = useRef<HTMLTextAreaElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const { mutate: uploadMutate, isPending: isUploading } = useUpload({
		onSuccess: response => {
			setImage(response?.image.url);
		},
		onError: () => {
			// handle error if needed
		},
	});

	const handleSend = () => {
		if (!message.trim() && !image) return;

		sendWSMessage({
			type: "GROUP_CHAT",
			data: {
				groupId: Number(groupId),
				senderId: user?.id,
				message: message.trim(),
				image,
			},
		});

		queryClient.refetchQueries({
			queryKey: ["chats", "group-messages"],
		});

		setMessage("");
		setImage(null);
	};

	const handleEmojiSelect = (emoji: { native: string }) => {
		const newMessage = message.slice(0, cursorPosition) + emoji.native + message.slice(cursorPosition);
		setMessage(newMessage);
		if (!inputRef.current) return;
		inputRef.current.value = newMessage;
		inputRef.current.focus();
		setCursorPosition(cursorPosition + emoji.native.length);
	};

	const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
		if (image) setImage(null);

		const file = event.target.files?.[0];
		if (!file) return;

		uploadMutate({ file });
	};

	const handleIconClick = () => {
		fileInputRef.current?.click();
	};

	return (
		<div className="w-full">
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
			<div className="relative w-full">
				<EmojiPicker
					className="absolute left-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500 hover:text-gray-700"
					onChange={handleEmojiSelect}
				/>
				<textarea
					ref={inputRef}
					className="flex-1 resize-none rounded-md border border-gray-300 dark:border-gray-700 p-2 pl-10 pr-16 w-full placeholder:text-gray-600 dark:placeholder:text-gray-300 placeholder:text-md"
					placeholder="Type a message..."
					rows={1}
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
				{/* Show file upload icon if no message and no image is uploading */}
				{!isUploading && !image && !message.trim() && (
					<>
						<button
							className="fa-solid fa-image text-gray-500 absolute right-2 top-1/2 transform -translate-y-1/2 cursor-pointer hover:text-gray-700"
							type="button"
							onClick={handleIconClick}
						/>
						<input ref={fileInputRef} accept="image/*" className="hidden" type="file" onChange={handleImageUpload} />
					</>
				)}
				{/* Show send button if there is a message or image */}
				{(!!message.trim() || !!image) && (
					<Button
						className="absolute right-2 top-1/2 -translate-y-1/2 h-8 px-3 py-1"
						type="button"
						onClick={handleSend}
					>
						Send
					</Button>
				)}
			</div>
		</div>
	);
};
