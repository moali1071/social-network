import { cn } from "@/lib/utils";
import { GroupChat } from "@/api/endpoints/chats/useFetchGroupMessages";
import { UserAvatar } from "@/components/common";
import dayjs from "dayjs";

interface GroupMessageProps {
	message: GroupChat;
	currentUserId: number;
}

export const GroupMessage = ({ message, currentUserId }: GroupMessageProps) => {
	const isCurrentUser = message.senderId === currentUserId;

	return (
		<div className={cn("flex flex-col gap-1", isCurrentUser ? "items-end" : "items-start")}>
			<div
				className={cn(
					"flex gap-2",
					isCurrentUser ? "justify-end" : "justify-start",
					isCurrentUser ? "flex-row-reverse" : "flex-row",
				)}
			>
				{!isCurrentUser && (
					<div className="flex flex-col items-center gap-0">
						<UserAvatar
							containerClassname="w-12 h-12"
							fallback={message.sender.name}
							src={message.sender.profilePicture}
						/>
						<span className="text-xs text-gray-400 -mt-4">{dayjs(message.createdAt).format("HH:mm")}</span>
					</div>
				)}
				<div className="flex flex-col gap-1">
					<div
						className={cn(
							"rounded-lg p-3 max-w-[300px]",
							isCurrentUser ? "bg-blue-500 text-white" : "bg-gray-500 text-white",
						)}
					>
						{!isCurrentUser && (
							<span className="text-xs text-white font-semibold block mb-1">{message.sender.name}</span>
						)}
						<p>{message.message}</p>
					</div>
					{isCurrentUser && (
						<span className="text-xs text-gray-400 text-right">{dayjs(message.createdAt).format("HH:mm")}</span>
					)}
				</div>
			</div>
		</div>
	);
};
