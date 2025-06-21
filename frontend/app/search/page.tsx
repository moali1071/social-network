"use client";

import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedCallback } from "use-debounce";
import { useEffect, useRef, useState } from "react";
import { UserAvatar } from "@/components/common";
import { useRouter } from "next/navigation";
import { useFetchSearchUsers } from "@/api/endpoints/misc/useFetchSearchUsers";

export default function Search() {
	const [search, setSearch] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);

	const router = useRouter();

	const debouncedSearch = useDebouncedCallback(q => {
		setSearch(q);
	}, 1000);

	const { data: searchData, isLoading } = useFetchSearchUsers(
		{ search, limit: 5, offset: 0 },
		{ enabled: search.length > 0 },
	);

	useEffect(() => {
		document.body.style.overflowY = "hidden";
		const main = document.querySelector("main");

		if (main) {
			main.style.padding = "0 0 0 0";
		}

		return () => {
			document.body.style.overflowY = "initial";
			if (main) {
				main.style.padding = "1.25rem";
			}
		};
	}, []);

	const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
		if (inputRef.current && e.target instanceof Node && !inputRef.current.contains(e.target)) {
			inputRef.current.blur();
		}
	};

	return (
		<div onClick={handleBackgroundClick}>
			<div className="relative">
				<i className="absolute top-1/2 left-7 -translate-y-1/2 text-gray-500 dark:text-gray-400 fa-solid fa-magnifying-glass" />
				<div className="p-5 bg-white w-full shadow-lg z-50 border-t-2 border-gray-200 dark:bg-gray-800 dark:text-white dark:border-gray-700">
					<Input
						ref={inputRef}
						className="w-full bg-gray-200 dark:bg-gray-600 focus-visible:ring-0 pl-8"
						placeholder="Search users..."
						onChange={e => debouncedSearch(e.target.value)}
					/>
				</div>
			</div>

			<div className="flex flex-col gap-4 pt-4 px-4">
				{search.length === 0 && (
					<span className="p-2 flex items-center justify-center min-h-96 text-gray-500 dark:text-gray-400">
						Start typing to search...
					</span>
				)}

				{!isLoading && searchData?.users.length === 0 && search.length > 0 ? (
					<span className="p-2 flex items-center justify-center min-h-96 text-gray-500 dark:text-gray-400">
						No users found.
					</span>
				) : isLoading ? (
					<>
						{[...Array(5)].map((_, index) => (
							<div key={index} className="flex items-center gap-2 p-2">
								<Skeleton className="w-8 h-8 rounded-full" />
								<Skeleton className="h-4 max-w-[200px] w-full" />
							</div>
						))}
					</>
				) : (
					searchData?.users.map(user => (
						<div
							key={user.id}
							className="flex items-center gap-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md cursor-pointer"
							onClick={() => {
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
}
