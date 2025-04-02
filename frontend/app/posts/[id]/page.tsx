"use client";

import { Spinner } from "@/components/common";
import { use } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchPostById } from "@/api/endpoints/posts/useFetchPostById";
import { PostCard } from "@/components/home";

export default function Post({ params }: { params: Promise<{ id: number }> }) {
	const { id } = use(params);
	const { user } = useAuth();
	console.log(id);

	const { data, isLoading, isError, isSuccess } = useFetchPostById({
		postId: id,
		userId: user?.id || 0,
	});

	if (isLoading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}

	// TODO: make it pretty
	if (isError) return <div className="flex justify-center items-center h-screen">Error</div>;
	if (!data) return <div>Post not found</div>;

	return PostCard
}
