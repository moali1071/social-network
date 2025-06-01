import { Button } from "@/components/ui/button";
import { CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { IComment, IUser } from "@/api/types";
import { useAuth } from "@/contexts/AuthContext";
import { useCommentLikeReaction } from "@/api/endpoints/reactions";
import { useQueryClient } from "@tanstack/react-query";
import { UserAvatar } from "@/components/common";
import { useState } from "react";

interface CommentProps {
	comment: IComment & {
		author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
		isLiked: boolean;
		likesCount: number;
	};
}

export default function Comment({ comment }: CommentProps) {
	const { user } = useAuth();

	const [animate, setAnimate] = useState(false);

	const queryClient = useQueryClient();

	const { mutate } = useCommentLikeReaction({
		onError: error => {
			console.log("Error liking comment:", error);
		},
		onSuccess: () => {
			setAnimate(true);
			setTimeout(() => setAnimate(false), 300);
			queryClient.setQueryData(
				["comments", comment.postId],
				(oldData: { pages: Array<{ comments: Array<CommentProps["comment"]> }>; pageParams: number }) => {
					if (!oldData) return oldData;

					const updatedComments = oldData.pages.map(page => ({
						...page,
						comments: page.comments.map(c => {
							if (c.id !== comment.id) return c;

							return {
								...c,
								isLiked: !c.isLiked,
								likesCount: c.isLiked ? c.likesCount - 1 : c.likesCount + 1,
							};
						}),
					}));

					return { ...oldData, pages: updatedComments };
				},
			);
		},
	});

	return (
		<div>
			<CardHeader>
				<div className="flex flex-row justify-between gap-4 flex-wrap">
					<div className="flex flex-row items-center gap-2.5">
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
			<CardContent className="relative p-0 ml-[4.7rem] bottom-[20px]">
				<p>{comment.content}</p>
				<div className="pt-2 pr-4">
					<img className="object-contain max-h-[400px] w-auto" src={comment.attachments || undefined} />
				</div>
			</CardContent>
			<CardFooter className="gap-4 ml-0 md:ml-[3.2rem]">
				<Button
					className="w-[6rem]"
					onClick={() => {
						mutate({ commentId: comment.id, userId: user?.id || 0 });
					}}
				>
					<i
						className={`${comment.isLiked ? "fa-solid text-red-500" : "fa-regular"} fa-lg fa-heart 
							${animate ? "animate-pop" : ""}`}
					></i>
					{comment.likesCount}
				</Button>
			</CardFooter>
		</div>
	);
}
