import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { IComment, IUser } from "@/api/types";
import { UserAvatar } from "@/components/common";

interface Params {
	comment: IComment & {
		author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
}

export default function Comment({ comment }: Params) {
	return (
		<div>
			<CardHeader className="">
				<div className="flex flex-row justify-between gap-4 flex-wrap">
					<div className="flex flex-row items-center gap-2">
						<UserAvatar
							containerClassname="m-0 size-10 relative top-2"
							fallback={comment.author.name}
							src={comment.author.profilePicture}
						/>
						<CardTitle className="text-sm">{comment.author.name}</CardTitle>
						<CardDescription className="text-xs">{comment.author.nickname}</CardDescription>
					</div>

					<CardDescription className="text-xs p-0">
						<span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })} </span>
					</CardDescription>
				</div>
			</CardHeader>
			<CardContent className="ml-0 md:ml-[3.2rem] inline-flex relative bottom-[15px] pb-2">
				<p>{comment.content}</p>
				<div className="pt-2 pr-4">
					<img className="object-contain max-h-[400px] w-auto" src={comment.attachments || undefined} />
				</div>
			</CardContent>
		</div>
	);
}
