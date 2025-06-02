"use client";

import { BackButton, Spinner } from "@/components/common";
import { CommentSkeleton } from "@/components/home/Comment/CommentSkeleton";
import { CreatePostCard, PostCard } from "@/components/home";
import { use, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchComments } from "@/api/endpoints/comments/useFetchComments";
import { useFetchPostById } from "@/api/endpoints/posts/useFetchPostById";
import { useInView } from "react-intersection-observer";
import Comment from "@/components/home/Comment/Comment";

export default function Post({ params }: { params: Promise<{ id: number }> }) {
	const { id } = use(params);
	const { user } = useAuth();

	const {
		data: postData,
		isLoading: isLoadingPost,
		isError: isPostError,
	} = useFetchPostById({ postId: id, userId: user?.id || 0 }, { enabled: !!user?.id });

	const { ref, inView } = useInView();

	const {
		data: commentsData,
		isLoading: isLoadingComments,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
		refetch: refetchComments,
	} = useFetchComments({ postId: id, limit: 10, offset: 0, userId: user?.id || 0 });

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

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
			<BackButton />
			<div className="pt-5 divide-y-[0.1px] divide-gray-500">
				<PostCard clickable={false} containerClassName="mb-4" post={postData?.post} />
				<CreatePostCard postId={id} type="Reply" />
				{isLoadingComments ? (
					<>
						{[...Array(2)].map((_, index) => (
							<CommentSkeleton key={index} />
						))}
					</>
				) : (
					isSuccess &&
					commentsData?.pages
						.flatMap(page => page.comments)
						.map((comment, index) => (
							<div
								key={comment.id}
								ref={index === (commentsData.pages.flatMap(page => page.comments).length || 0) - 5 ? ref : null}
							>
								<Comment comment={comment} refetch={refetchComments} />
							</div>
						))
				)}
				{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
				<div></div>
			</div>
		</>
	);
}
