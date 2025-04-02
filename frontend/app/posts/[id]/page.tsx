"use client";

import { CreatePostCard, PostCard } from "@/components/home";
import { Spinner } from "@/components/common";
import { use } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchComments } from "@/api/endpoints/comments/useFetchComments";
import { useFetchPostById } from "@/api/endpoints/posts/useFetchPostById";
import Comment from "@/components/home/Comment/Comment";

export default function Post({ params }: { params: Promise<{ id: number }> }) {
	const { id } = use(params);
	const { user } = useAuth();

	const {
		data: postData,
		isLoading: isLoadingPost,
		isError: isPostError,
	} = useFetchPostById({
		postId: id,
		userId: user?.id || 0,
	});

	const {
		data: commentsData,
		isLoading: isLoadingComments,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchComments({ postId: id, limit: 10, offset: 0 });

	console.log(commentsData);
	console.log(commentsData?.pages.flatMap(page => page.comments));

	// TODO: make it pretty
	if (isLoadingPost) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}
	if (isPostError) return <div className="flex justify-center items-center h-screen">Error</div>;
	if (!postData) return <div>Post not found</div>;

	return (
		<>
			<PostCard post={postData?.post} />
			<div className="pt-5 divide-y-[0.1px] divide-gray-500">
				<CreatePostCard postId={id} type="Reply" />
				{commentsData?.pages
					.flatMap(page => page.comments)
					.map(comment => <Comment key={comment.id} comment={comment} />)}
			</div>
		</>
	);
}
