import { Skeleton } from "../ui/skeleton";

export default function GroupSkeleton() {
	return (
		<>
			<Skeleton className="h-[18rem] gap-4">
				<Skeleton className="h-[9rem] mb-5" />
				<div className="flex flex-col pl-4">
					<div className="flex justify-between">
						<Skeleton className="h-4 w-[35%]" />
						<Skeleton className="h-6 w-[20%] mr-5" />
					</div>
					<Skeleton className="h-4 w-40" />
					<Skeleton className="h-10 w-[80%] mt-4" />
				</div>
			</Skeleton>
		</>
	);
}
