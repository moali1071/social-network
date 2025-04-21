import { CardDescription, CardHeader, CardTitle } from "../ui/card";
import { formatDistanceToNow } from "date-fns";
import { IChat, IUser } from "@/api/types";
import { Separator } from "../ui/separator";
import { UserAvatar } from "../common";

interface Props {
	message: Pick<IChat, "id" | "message" | "isRead" | "createdAt"> & {
		user: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
}

export default function Message() {
	return (
		<>
			<CardHeader className="flex flex-row items-center p-1 pb-2 pr-5">
				<UserAvatar
					containerClassname="m-1 size-10 relative top-2"
					// fallback={comment.author.name}
					// src={comment.author.profilePicture}
				/>
				<div className="flex flex-row items-center justify-between w-full">
					<div className="flex flex-row items-center gap-2.5 pl-2">
						<CardTitle className="text-sm">John Doe</CardTitle>
						<CardDescription className="text-xs">johndoe</CardDescription>
					</div>

					<CardDescription className="text-xs">{formatDistanceToNow(new Date(), { addSuffix: true })}</CardDescription>
				</div>
			</CardHeader>
			<CardDescription className="relative bottom-[18px] p-0 ml-[3.6rem] max-w-full">
				ho my name is john doe and i am
			</CardDescription>
			<Separator />
		</>
	);
}
