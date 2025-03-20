import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

import { Button } from "../ui/button";
import { formatDistanceToNow } from "date-fns";
import { IComment, IPost, IReaction, IUser } from "@/api/types";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { usePostLikeReaction } from "@/api/endpoints/reactions/usePostLikeReaction";
import { UserAvatar } from "../common";
import { useState } from "react";
interface PostProps {
	post: IPost & {
		likes: number[];
		comments: IComment[];
		author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
}

export const PostCard = ({ post }: PostProps) => {
	const { user } = useAuth();

	// check if initally liked
	const isInitiallyLiked = post.likes.some(like => like === user?.id);

	const [isLiked, setIsLiked] = useState(isInitiallyLiked);
	// const [isLiked, setIsLiked] = useState(false);
	const [animate, setAnimate] = useState(false);
	const [count, setCount] = useState({
		likes: post.likes.length,
		comments: post.comments.length,
	});

	const { mutate, isPending } = usePostLikeReaction({
		onMutate: async ({ postId, userId }) => {
			setIsLiked(prev => !prev);
			setCount(prev => ({
				...prev,
				likes: isLiked ? prev.likes - 1 : prev.likes + 1,
			}));
			setAnimate(true);
			setTimeout(() => setAnimate(false), 300);
		},
		onError: () => {
			setIsLiked(prev => !prev);
			setCount(prev => ({
				...prev,
				likes: isLiked ? prev.likes + 1 : prev.likes - 1,
			}));
			toast.error("Failed to update like");
		},
	});

	const handleLike = () => {
		if (!user) {
			toast.error("You must be logged in to like a post");
			return;
		}

		mutate({ postId: post.id, userId: user.id });
	};

	return (
		<Card>
			<CardHeader>
				<div className="flex flex-row justify-between gap-4 flex-wrap">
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
				</div>
			</CardHeader>
			<CardContent className="ml-0 md:ml-[3.2rem]">
				<p>{post.content}</p>
				<div className="mt-4">
					<img className="max-h-[500px] max-w-[500px]" src={post.attachments || undefined} />
				</div>
			</CardContent>
			<CardFooter className="gap-4 ml-0 md:ml-[3.2rem]">
				<Button className="w-[6rem]" onClick={handleLike}>
					<i
						className={`${isLiked ? "fa-solid text-red-500" : "fa-regular"} fa-lg fa-heart 
							${animate ? "animate-pop" : ""}`}
					></i>
					{count.likes}
				</Button>
				<Button className="w-[6rem] items-center">
					<i className="fa-regular fa-lg fa-comment"></i>
					{count.comments}
				</Button>
			</CardFooter>
		</Card>
	);
};
