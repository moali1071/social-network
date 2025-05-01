import { Button } from "../../ui/button";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreatePostCard } from "../CreatePostCard/CreatePostCard";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatDistanceToNow } from "date-fns";
import { IPost, IUser } from "@/api/types";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "../../common";
import { useState } from "react";

interface ReplyProps {
	post: IPost & {
		isLiked: boolean;
		likeCount: number;
		commentCount: number;
		author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
}

export const PostReply = ({ post }: ReplyProps) => {
	const [commentCount, setCommentCount] = useState(post.commentCount);
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={() => setOpen(!open)}>
			<DialogTrigger asChild>
				<Button className="w-[6rem] items-center data-no-propagation" onClick={e => e.stopPropagation()}>
					<i className="fa-regular fa-lg fa-comment"></i>
					{commentCount}
				</Button>
			</DialogTrigger>
			<DialogContent className="flex flex-col gap-0">
				<DialogTitle className="sr-only">Reply</DialogTitle>
				<DialogDescription className="hidden"></DialogDescription>
				<CardHeader className="flex flex-row justify-between gap-4 flex-wrap">
					<div className="flex flex-row items-center gap-2">
						<UserAvatar containerClassname="m-0 size-11" fallback={post.author.name} src={post.author.profilePicture} />
						<div className="flex flex-col ml-1">
							<CardTitle className="text-sm">{post.author.name}</CardTitle>
							<CardDescription className="text-xs">{post.author.nickname}</CardDescription>
						</div>
					</div>
					<CardDescription className="text-xs">
						<span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })} </span>
					</CardDescription>
				</CardHeader>
				<div className="flex flex-row">
					<Separator className="h-100 relative left-10 bottom-2" orientation="vertical" />
					<CardContent className="ml-[2rem] md:ml-[3.2rem]">
						<p>{post.content}</p>
						<div className="mt-4">
							<img className="object-contain max-h-[200px] w-auto" src={post.attachments || undefined} />
						</div>
					</CardContent>
				</div>
				<CreatePostCard
					postId={post?.id}
					type="Reply"
					onSubmit={() => {
						setOpen(false);
						setCommentCount(prev => prev + 1);
					}}
				/>
			</DialogContent>
		</Dialog>
	);
};

// TODO
// click bubbles when dialog box is open
