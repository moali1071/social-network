import { Input } from "./ui/input";
import { Skeleton } from "./ui/skeleton";
import { Spinner, UserAvatar } from "./common";
import { useDebouncedCallback } from "use-debounce";
import { useEffect, useRef, useState } from "react";
import { useFetchUserByNickname } from "@/api/endpoints/users";
import { useInView } from "react-intersection-observer";
import { useRouter } from "next/navigation";
import { useSearchUsers } from "@/api/endpoints/misc/useSearchUsers";

export const SearchUserDropdown = () => {
	const [search, setSearch] = useState("");
	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const router = useRouter();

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
	} = useSearchUsers({
		searchQuery: search,
	});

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

	return (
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
				<div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 rounded-md shadow-lg max-h-[940px] overflow-y-auto">
					<div className="flex flex-col gap-2 p-2">
						{!isLoading && searchData?.pages.flatMap(page => page.users).length === 0 ? (
							<span className="text-gray-500 p-2">No users found</span>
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
							isSuccess &&
							searchData?.pages
								.flatMap(page => page.users)
								.map((user, index) => (
									<div
										key={user.id}
										ref={index === (searchData.pages.flatMap(page => page.users).length || 0) - 3 ? ref : null}
										className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md cursor-pointer"
										onClick={() => router.push(`/users/${user.nickname}`)}
									>
										<UserAvatar
											containerClassname="w-8 h-8 mx-0 my-0"
											fallback={`${user.firstName} ${user.lastName}`}
											src={user.profilePicture}
										/>
										<span>{`${user.firstName} ${user.lastName}`}</span>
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
	);
};
