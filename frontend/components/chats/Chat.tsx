import { CardDescription, CardHeader, CardTitle } from "../ui/card";
import { IChat, IUser } from "@/api/types";
import { Separator } from "../ui/separator";
import { UserAvatar } from "../common";

interface Props {
	chat: Pick<IChat, "id" | "message" | "isRead" | "createdAt"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
}

export const Chat = ({ chat }: Props) => {
	return (
		<div className="hover:cursor-pointer hover:bg-gray-50 hover:dark:bg-[rgb(11,11,13)]">
			<CardHeader className="flex flex-row items-center p-1 pb-2 pr-5">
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

					<CardDescription className="text-xs">{chat.createdAt}</CardDescription>
				</div>
			</CardHeader>
			<CardDescription className="relative bottom-[18px] p-0 ml-[3.6rem] max-w-full">
				{chat.message.length > 50 ? `${chat.message.slice(0, 50)}...` : chat.message}
			</CardDescription>
		</div>
	);
};
