import { Button, ButtonProps } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import { Spinner, UserAvatar } from "../common";
import { useAuth } from "@/contexts/AuthContext";
import { useDebouncedCallback } from "use-debounce";
import { useFetchChatUsers } from "@/api/endpoints/chats";
import { useInView } from "react-intersection-observer";

interface NewChatDialogProps {
	buttonProps?: ButtonProps;
	buttonContent?: React.ReactNode;
	setChatUserId: Dispatch<SetStateAction<number | undefined>>;
}

export const NewChatDialog = (props: NewChatDialogProps) => {
	const { buttonProps, setChatUserId, buttonContent } = props;

	const { user } = useAuth();

	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");

	const debouncedSearch = useDebouncedCallback(q => {
		setSearch(q);
	}, 1000);

	const { ref, inView } = useInView();

	const { data, isLoading, hasNextPage, fetchNextPage, refetch, isFetchingNextPage, isSuccess } = useFetchChatUsers(
		{
			userId: user?.id || 0,
			search,
			offset: 0,
			limit: 10,
		},
		{ enabled: open && !!user?.id },
	);

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	useEffect(() => {
		refetch();
	}, [search]);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button variant="blue" {...buttonProps}>
					{buttonContent || "Start a Chat"}
				</Button>
			</DialogTrigger>
			<DialogContent className="p-0">
				<DialogHeader className="px-4 pt-6">
					<DialogTitle>New Chat</DialogTitle>
				</DialogHeader>
				<div className="px-4">
					<Input
						className="w-full bg-gray-200 dark:bg-gray-600 focus-visible:ring-0"
						defaultValue={search}
						placeholder="Search..."
						onChange={e => debouncedSearch(e.target.value)}
					/>
				</div>
				<div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
					{!isLoading && data?.pages.flatMap(page => page.chatUsers).length === 0 ? (
						<div className="px-4 pb-4 max-h-[300px] min-h-[300px] flex items-center justify-center">
							<span className="text-gray-500">No user found.</span>
						</div>
					) : isLoading ? (
						<>
							{[...Array(10)].map((_, index) => (
								<div key={index} className="flex items-center gap-2 p-[8px] px-4">
									<Skeleton className="w-10 h-10 rounded-full" />
									<Skeleton className="h-5 flex-1 max-w-[200px]" />
								</div>
							))}
						</>
					) : (
						isSuccess &&
						data?.pages
							.flatMap(page => page.chatUsers)
							.map((user, index) => (
								<div
									key={user.id}
									ref={index === (data.pages.flatMap(page => page.chatUsers).length || 0) - 5 ? ref : null}
									className="flex items-center gap-4 p-[8px] px-4 hover:bg-gray-100 transition-colors duration-200 dark:hover:bg-gray-700 cursor-pointer"
									onClick={() => {
										setChatUserId(user.id);
										setOpen(false);
									}}
								>
									<UserAvatar containerClassname="w-10 h-10 mx-0 my-0" fallback={user.name} src={user.profilePicture} />
									<span>{user.name}</span>
								</div>
							))
					)}

					{isFetchingNextPage && <Spinner className="flex-1" size="small" />}
				</div>
			</DialogContent>
		</Dialog>
	);
};
