"use client";

import { ChatSkeleton } from "@/components/chats/ChatSkeleton";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/common";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useFetchChats } from "@/api/endpoints/chats/useFetchChats";
import { useInView } from "react-intersection-observer";
import Chat from "@/components/chats/Chat";

export default function Chats() {
	const { user } = useAuth();

	const { ref, inView } = useInView();

	const { data, isLoading, isError, isSuccess, hasNextPage, isFetchingNextPage, fetchNextPage } = useFetchChats({
		userId: user?.id || 0,
		limit: 10,
	});

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	const chats = data?.pages.flatMap(page => page.chats);

	if (isError) return <div className="flex justify-center items-center h-screen">Error</div>;

	return (
		<div className="overflow-hidden">
			<h1 className="text-2xl pl-3 pb-2">Messages</h1>
			<Separator className="h-[3px]" />
			{isLoading ? (
				<>
					{[...Array(8)].map((_, index) => (
						<ChatSkeleton key={index} />
					))}
				</>
			) : (
				isSuccess &&
				chats?.map((chat, index) => (
					<div key={index} ref={index === (chats.length || 0) - 5 ? ref : null}>
						<Chat chat={chat} />
					</div>
				))
			)}
			{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
		</div>
	);
}
