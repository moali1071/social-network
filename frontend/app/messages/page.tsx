"use client";

import { Chat, ChatSkeleton, ChatView } from "@/components/chats";
import { NewChatDialog } from "@/components/chats/NewChatDialog";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/common";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useFetchChats } from "@/api/endpoints/chats";
import { useInView } from "react-intersection-observer";

export default function Chats() {
	const { user } = useAuth();

	const [chatUserId, setChatUserId] = useState<number | undefined>();

	const { ref, inView } = useInView();

	const { data, isLoading, isSuccess, hasNextPage, isFetchingNextPage, fetchNextPage } = useFetchChats({
		userId: user?.id || 0,
		limit: 10,
	});

	useEffect(() => {
		document.body.style.overflowY = "hidden";

		return () => {
			document.body.style.overflowY = "initial";
		};
	}, []);

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	const chats = data?.pages.flatMap(page => page.chats);

	return (
		<div className="grid grid-cols-[2fr_auto_2fr] gap-2 h-full">
			<div>
				<div>
					<div className="flex items-center justify-between">
						<h1 className="text-2xl p-5">Messages</h1>

						<NewChatDialog
							buttonContent={<i className="fa-solid fa-pen-to-square fa-xl"></i>}
							buttonProps={{ variant: "ghost", size: "icon" }}
							setChatUserId={setChatUserId}
						/>
					</div>

					<Separator className="h-[3px]" />
				</div>

				{isLoading ? (
					<>
						{[...Array(8)].map((_, index) => (
							<ChatSkeleton key={index} />
						))}
					</>
				) : (
					<div className="overflow-y-auto h-[calc(100vh-100px)]">
						{isSuccess &&
							chats?.map((chat, index) => (
								<div
									key={chat.id}
									ref={index === (chats.length || 0) - 1 ? ref : null}
									onClick={() => setChatUserId(chat.user.id)}
								>
									<Chat chat={chat} />

									{index !== (chats.length || 0) - 1 && <Separator />}
								</div>
							))}

						{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
					</div>
				)}
			</div>

			<Separator className="h-full w-[1px] bg-gray-300" orientation="vertical" />

			<ChatView chatUserId={chatUserId} setChatUserId={setChatUserId} />
		</div>
	);
}
