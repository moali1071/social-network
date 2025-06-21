import { Button, ButtonProps } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { GroupInviteUser } from "./GroupInviteUser";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useDebouncedCallback } from "use-debounce";
import { useFetchGroupRequestsUsersForInvites } from "@/api/endpoints/groups/requests";
import { useState } from "react";

interface GroupInviteUserDialogProps {
	groupId: number;
	buttonProps?: ButtonProps;
	buttonContent?: React.ReactNode;
}

export const GroupInviteUserDialog = (props: GroupInviteUserDialogProps) => {
	const { groupId, buttonContent, buttonProps } = props;

	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");

	const debouncedSearch = useDebouncedCallback(q => {
		setSearch(q);
	}, 1000);

	const { data: searchData, isLoading } = useFetchGroupRequestsUsersForInvites(
		{ search, groupId },
		{ enabled: open && search.length > 0 },
	);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<Tooltip>
				<TooltipTrigger asChild>
					<DialogTrigger asChild>
						<Button
							className="md:fixed bottom-4 left-[17rem] z-10 w-14 h-14 rounded-full flex items-center justify-center"
							{...buttonProps}
						>
							{buttonContent || <i className="fa-solid fa-plus"></i>}
						</Button>
					</DialogTrigger>
				</TooltipTrigger>
				<TooltipContent side="right">
					<p>Invite a user to the group</p>
				</TooltipContent>
			</Tooltip>

			<DialogContent>
				<DialogHeader>
					<DialogTitle>Invite User</DialogTitle>
				</DialogHeader>

				<Input
					className="w-full bg-gray-200 dark:bg-gray-600 focus-visible:ring-0"
					placeholder="Search users..."
					onChange={e => debouncedSearch(e.target.value)}
				/>

				<div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto">
					{search.length === 0 ? (
						<span className="flex items-center justify-center text-gray-500 dark:text-gray-400">
							Start typing to search...
						</span>
					) : isLoading ? (
						<>
							{[...Array(5)].map((_, index) => (
								<div key={index} className="flex items-center gap-2 p-2">
									<Skeleton className="w-8 h-8 rounded-full" />
									<Skeleton className="h-4 flex-1" />
								</div>
							))}
						</>
					) : searchData?.users.length === 0 ? (
						<span className="flex items-center justify-center text-gray-500 dark:text-gray-400">
							No users found or has already been invited or has joined the group.
						</span>
					) : (
						searchData?.users.map(user => <GroupInviteUser key={user.id} groupId={groupId} user={user} />)
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
};
