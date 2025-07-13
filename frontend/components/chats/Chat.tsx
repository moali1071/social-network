import { CardDescription, CardHeader, CardTitle } from "../ui/card";
import { IChat, IUser } from "@/api/types";
import { UserAvatar } from "../common";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

interface Props {
	chat: Pick<IChat, "id" | "message" | "senderId" | "isRead" | "createdAt"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
	chatUserId?: number;
}

export const Chat = ({ chat, chatUserId }: Props) => {
	const utcOffset = dayjs().utcOffset();

	return (
		<div className="hover:cursor-pointer hover:bg-gray-50 hover:dark:bg-[rgb(11,11,13)]">
			<CardHeader className="flex flex-row items-center p-1 pb-1 pr-5">
				<UserAvatar
					containerClassname="m-1 size-10 relative top-2"
					fallback={chat.user.name}
					src={chat.user.profilePicture}
				/>
				<div className="flex flex-row items-center justify-between w-full">
					<div className="flex flex-row items-center gap-2.5 pl-2">
						<CardTitle className="text-sm">{chat.user.name}</CardTitle>
						<CardDescription className="text-xs">{chat.user.nickname}</CardDescription>
					</div>

					<CardDescription className="text-xs">{dayjs(chat.createdAt).add(utcOffset, "m").fromNow()}</CardDescription>
				</div>
			</CardHeader>
			<div className="flex flex-row justify-between relative bottom-2 pb-1">
				<CardDescription className="pl-[3.6rem]">
					{chat.message.length > 50 ? `${chat.message.slice(0, 50)}...` : chat.message}
				</CardDescription>
				{!chat.isRead && chat.senderId === chat.user.id && chatUserId !== chat.user.id && (
					<div className="pr-[2.5rem] pt-[2px]">
						<span className="relative flex size-3">
							<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75"></span>
							<span className="relative inline-flex size-3 rounded-full bg-blue-500"></span>
						</span>
					</div>
				)}
			</div>
		</div>
	);
};
