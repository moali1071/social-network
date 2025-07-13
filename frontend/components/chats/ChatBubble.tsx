import { Chat } from "@/api/endpoints/chats";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";
import { GroupChat } from "@/api/endpoints/chats/useFetchGroupMessages";
import { UserAvatar } from "../common";
import dayjs from "dayjs";

interface ChatBubbleProps {
	message: Chat | GroupChat;
	currentUserId: number;
}

export const ChatBubble = forwardRef<HTMLDivElement, ChatBubbleProps>((props, ref) => {
	const { message, currentUserId } = props;

	const utcOffset = dayjs().utcOffset();

	return (
		<>
			<div className="flex items-center gap-4">
				{message.senderId !== currentUserId && (
					<UserAvatar
						containerClassname="mx-0 my-0 w-10 h-10 min-w-10 min-h-10"
						fallback={message.sender.name}
						src={message.sender.profilePicture}
					/>
				)}

				<div
					className={cn(
						"rounded-lg p-3",
						message.senderId === currentUserId ? "ml-auto bg-blue-500" : "mr-auto bg-gray-500",
					)}
				>
					{message.attachments && (
						<img
							alt="attachment"
							className="w-32 h-32 rounded-lg object-cover mb-2 cursor-pointer"
							src={message.attachments}
							onClick={() => {
								window.open(message.attachments, "_blank");
							}}
							onError={e => {
								(e.target as HTMLImageElement).style.display = "none";
							}}
						/>
					)}

					<span className="text-sm text-gray-200 break-words break-all whitespace-pre-line">{message.message}</span>
				</div>
			</div>

			<span className={cn("text-xs text-gray-400", message.senderId === currentUserId ? "ml-auto" : "mr-auto")}>
				{dayjs(message.createdAt).add(utcOffset, "m").format("hh:mm A")}
			</span>
		</>
	);
});
