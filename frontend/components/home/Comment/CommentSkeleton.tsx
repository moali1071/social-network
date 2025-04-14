import { Skeleton } from "@/components/ui/skeleton";

export function CommentSkeleton() {
	return (
		<div className="flex items-center space-x-4 p-10">
			<Skeleton className="h-10 w-10 rounded-full" />
			<div className="space-y-2">
				<Skeleton className="h-4 w-40" />
				<Skeleton className="h-4 w-[300px]" />
			</div>
		</div>
	);
}
