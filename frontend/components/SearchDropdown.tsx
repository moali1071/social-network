import { Dispatch, SetStateAction, useState } from "react";
import { Input } from "./ui/input";
import { Skeleton } from "./ui/skeleton";
import { useDebouncedCallback } from "use-debounce";
import { useFetchSearchUsers } from "@/api/endpoints/misc/useFetchSearchUsers";
import { UserAvatar } from "./common";
import { useRouter } from "next/navigation";

interface SearchUserDropdownProps {
	setOpenDropdown: Dispatch<SetStateAction<boolean>>;
}

export const SearchUserDropdown = (props: SearchUserDropdownProps) => {
	const { setOpenDropdown } = props;

	const [search, setSearch] = useState("");

	const router = useRouter();

	const debouncedSearch = useDebouncedCallback(q => {
		setSearch(q);
	}, 1000);

	const { data: searchData, isLoading } = useFetchSearchUsers(
		{ search, limit: 5, offset: 0 },
		{ enabled: search.length > 0 },
	);

	return (
		<div>
			<div className="p-2">
				<Input
					className="w-full bg-gray-200 dark:bg-gray-600 focus-visible:ring-0"
					placeholder="Search users..."
					onChange={e => debouncedSearch(e.target.value)}
				/>
			</div>

			<div className="flex flex-col gap-4 pt-4">
				{search.length === 0 && (
					<span className="p-2 flex items-center justify-center min-h-screen  text-gray-500 dark:text-gray-400">
						Start typing to search...
					</span>
				)}

				{!isLoading && searchData?.users.length === 0 && search.length > 0 ? (
					<span className="p-2 flex items-center justify-center min-h-screen text-gray-500 dark:text-gray-400">
						No users found.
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
				) : (
					searchData?.users.map(user => (
						<div
							key={user.id}
							className="flex items-center gap-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md cursor-pointer"
							onClick={() => {
								setOpenDropdown(false);
								router.push(user?.nickname ? `/${user.nickname}` : `/profile/${user?.id}`);
							}}
						>
							<UserAvatar
								containerClassname="w-8 h-8 mx-0 my-0"
								fallback={`${user.firstName} ${user.lastName}`}
								src={user.profilePicture}
							/>

							<div className="flex flex-col">
								<span>{`${user.firstName} ${user.lastName}`}</span>
								<span className="text-gray-500">{user.nickname}</span>
							</div>
						</div>
					))
				)}
			</div>
		</div>
	);
};
