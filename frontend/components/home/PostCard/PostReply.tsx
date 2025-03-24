import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CreatePostCard } from "../CreatePostCard/CreatePostCard";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { formatDistanceToNow } from "date-fns";
import { IComment, IPost, IReaction, IUser } from "@/api/types";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "../../common";
import { useState } from "react";

interface ReplyProps {
	post: IPost & {
		likes: Array<Pick<IReaction, "authorId">>;
		comments: IComment[];
		author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
}

export const PostReply = ({ post }: ReplyProps) => {
	const [commentCount, setCommentCount] = useState(post.comments.length);
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={() => setOpen(!open)}>
			<DialogTrigger asChild>
				<Button className="w-[6rem] items-center">
					<i className="fa-regular fa-lg fa-comment"></i>
					{commentCount}
				</Button>
			</DialogTrigger>
			<DialogContent className="flex flex-col">
				<DialogTitle className="sr-only">Reply</DialogTitle>
				<DialogDescription className="hidden"></DialogDescription>
				<CardHeader className="flex flex-row justify-between gap-4 flex-wrap">
					{/* <div> with the above classes*/}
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
					{/* </div> */}
				</CardHeader>
				<div className="flex flex-row gap-2">
					<Separator className="h-100 relative left-10 bottom-2" orientation="vertical" />
					<CardContent className="ml-[2rem] md:ml-[3.2rem]">
						<p>{post.content}</p>
						<div className="mt-4">
							<img className="object-contain" src={post.attachments || undefined} />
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

// todo: hide separator on small screen
