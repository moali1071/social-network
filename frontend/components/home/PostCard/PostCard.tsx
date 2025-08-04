"use client";

import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { IPost, IUser } from "@/api/types";
import { PostReply } from "./PostReply";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { usePostLikeReaction } from "@/api/endpoints/reactions/usePostLikeReaction";
import { useQueryClient } from "@tanstack/react-query";
import { UserAvatar } from "../../common";
import { useRouter } from "next/navigation";
import { useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

interface PostProps {
	post: IPost & {
		isLiked: boolean;
		likeCount: number;
		commentCount: number;
		author: Pick<IUser, "id" | "name" | "nickname" | "profilePicture">;
	};
	clickable?: boolean;
	containerClassName?: string;
}

type PostCardPost = PostProps["post"];

export const PostCard = ({ post, containerClassName, clickable = true }: PostProps) => {
	const utcOffset = dayjs().utcOffset();

	const { user } = useAuth();
	const router = useRouter();

	const [isLiked, setIsLiked] = useState(post.isLiked);
	const [animate, setAnimate] = useState(false);
	const [likeCount, setLikeCount] = useState(post.likeCount);

	const queryClient = useQueryClient();

	const { mutate } = usePostLikeReaction({
		onMutate: () => {
			setIsLiked(prev => !prev);
			setLikeCount(prev => (isLiked ? prev - 1 : prev + 1));
			setAnimate(true);
			setTimeout(() => setAnimate(false), 300);

			queryClient.setQueryData(
				["user", "posts", "by-user", user?.id],
				(oldData: { pages: Array<{ posts: PostCardPost[] }>; pageParams: number }) => {
					if (oldData) {
						const updatedPosts = oldData.pages.map(page => ({
							...page,
							posts: page.posts.map(post => {
								if (post.id === post.id) {
									return {
										...post,
										isLiked: !isLiked,
										likeCount: isLiked ? post.likeCount - 1 : post.likeCount + 1,
									};
								}
								return post;
							}),
						}));
						return { ...oldData, pages: updatedPosts };
					}
					return oldData;
				},
			);

			queryClient.setQueryData(
				["user", "posts", user?.id],
				(oldData: { pages: Array<{ posts: PostCardPost[] }>; pageParams: number }) => {
					if (oldData) {
						const updatedPosts = oldData.pages.map(page => ({
							...page,
							posts: page.posts.map(post => {
								if (post.id === post.id) {
									return {
										...post,
										isLiked: !isLiked,
										likeCount: isLiked ? post.likeCount - 1 : post.likeCount + 1,
									};
								}
								return post;
							}),
						}));
						return { ...oldData, pages: updatedPosts };
					}
					return oldData;
				},
			);

			queryClient.setQueryData(["posts", post.id], (oldData: { post: PostCardPost }) => {
				if (oldData) {
					return {
						...oldData,
						post: {
							...oldData.post,
							isLiked: !isLiked,
							likeCount: isLiked ? oldData.post.likeCount - 1 : oldData.post.likeCount + 1,
						},
					};
				}
				return oldData;
			});
		},
		onError: () => {
			toast.error("Failed to update like");
		},
	});

	const handleLike = (e: React.MouseEvent) => {
		e.stopPropagation();

		if (!user) {
			toast.error("You must be logged in to like a post");
			return;
		}

		mutate({ postId: post.id, userId: user.id });
	};

	const handleClick = (e: React.MouseEvent) => {
		// Prevent navigating if the original click came from a button or inside Dialog
		const target = e.target as HTMLElement;

		if (target.closest("button") || target.closest("[data-no-propagation]")) {
			return;
		}

		router.push(`/posts/${post.id}`);
	};

	return (
		<Card
			className={
				clickable
					? `hover:cursor-pointer hover:bg-gray-50 hover:dark:bg-[rgb(11,11,13)] ${containerClassName}`
					: containerClassName
			}
			onClick={clickable ? handleClick : () => {}}
		>
			<CardHeader>
				<div className="flex flex-row justify-between gap-4 flex-wrap">
					<div className="flex flex-row items-center gap-2">
						<UserAvatar containerClassname="m-0 size-11" fallback={post.author.name} src={post.author.profilePicture} />
						<div className="flex flex-col ml-1">
							<CardTitle
								className="text-sm cursor-pointer transition-colors duration-200 ease-in-out hover:text-blue-500 dark:hover:text-blue-400"
								onClick={e => {
									e.stopPropagation();
									router.push(post.author.nickname ? `/${post.author.nickname}` : `/profile/${post.author.id}`);
								}}
							>
								{post.author.name}
							</CardTitle>
							<CardDescription className="text-xs">{post.author.nickname}</CardDescription>
						</div>
					</div>

					<CardDescription className="text-xs">
						<span>{dayjs(post.createdAt).add(utcOffset, "m").fromNow()} </span>
					</CardDescription>
				</div>
			</CardHeader>
			<CardContent className="ml-0 md:ml-[3.2rem]">
				<p className="break-words whitespace-pre-wrap">{post.content}</p>
				<div className="pt-2 pr-4">
					<img className="object-contain max-h-[400px] w-auto" src={post.attachments || undefined} />
				</div>
			</CardContent>
			<CardFooter className="gap-4 ml-0 md:ml-[3.2rem]">
				<Button className="w-[6rem] data-no-propagation" onClick={e => handleLike(e)}>
					<i
						className={`${isLiked ? "fa-solid text-red-500" : "fa-regular"} fa-lg fa-heart 
							${animate ? "animate-pop" : ""}`}
					></i>
					{likeCount}
				</Button>
				<PostReply post={post} />
			</CardFooter>
		</Card>
	);
};
