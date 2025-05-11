import { Button } from "@/components/ui/button";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import { Spinner, UserAvatar } from "../common";
import { useDebouncedCallback } from "use-debounce";
import { useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { useInvitationsSent } from "@/api/endpoints/invitations/useInvitationsSent";
import { useSearchUsers } from "@/api/endpoints/misc/useSearchUsers";

export const SendInvitationCard = ({ groupId, senderId }: { groupId: number; senderId: number }) => {
	const [search, setSearch] = useState("");
	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const debouncedSearch = useDebouncedCallback(q => {
		setSearch(q);
	}, 1000);
	const { ref, inView } = useInView();

	const {
		data: searchData,
		isLoading,
		isSuccess,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useSearchUsers({ searchQuery: search });
	const { mutate: sendInvitation, isPending } = useInvitationsSent();

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const handleInvite = (receiverId: number) => {
		sendInvitation({ groupId, senderId, receiverId });
	};

	return (
		<div className="flex justify-center items-center">
			<div ref={dropdownRef} className="relative w-full">
				<Input
					className="w-full bg-gray-200 dark:bg-gray-600 focus-visible:ring-0"
					placeholder="Search users..."
					onChange={e => {
						debouncedSearch(e.target.value);
						setIsOpen(true);
					}}
					onFocus={() => setIsOpen(true)}
				/>
				{isOpen && (
					<div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 rounded-md shadow-lg max-h-[240px] overflow-y-auto">
						<div className="flex flex-col p-1 gap-0">
							{isLoading ? (
								<>
									{" "}
									{[...Array(5)].map((_, index) => (
										<div key={index} className="flex items-center gap-1 p-2">
											<Skeleton className="w-8 h-8 rounded-full" />
											<Skeleton className="h-4 flex-1" />
										</div>
									))}{" "}
								</>
							) : (
								isSuccess &&
								searchData?.pages
									.flatMap(page => page.users)
									.map(user => (
										<div
											key={user.id}
											className="flex items-center justify-between py-0.5 px-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md cursor-pointer"
										>
											<div className="flex items-center gap-1">
												<UserAvatar
													containerClassname="w-8 h-8"
													fallback={`${user.firstName} ${user.lastName}`}
													src={user.profilePicture}
												/>
												<span>{`${user.firstName} ${user.lastName}`}</span>
											</div>
											<Button className="text-sm" disabled={isPending} onClick={() => handleInvite(user.id)}>
												{isPending ? "Inviting..." : "Invite"}
											</Button>
										</div>
									))
							)}
							{isFetchingNextPage && (
								<div className="py-2 flex justify-center">
									<Spinner className="flex-1" size="small" />
								</div>
							)}
						</div>
					</div>
				)}
			</div>
		</div>
	);
};
