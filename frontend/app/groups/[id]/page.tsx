// "use client";

// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Separator } from "@/components/ui/separator";
// import { Skeleton } from "@/components/ui/skeleton";
// import { Spinner } from "@/components/common";
// import { useEffect } from "react";
// // import { useFetchGroupDetails } from "@/api/endpoints/groups/useFetchGroupDetails";
// import { useRouter } from "next/router";

// export default function GroupDetailsPage() {
// 	const router = useRouter();
// 	const { id } = router.query; // Get group ID from URL

// 	const { data: groupData, isLoading, isSuccess } = useFetchGroupDetails({ id });

// 	useEffect(() => {
// 		// Example effect if additional actions are required
// 	}, [id]);

// 	return (
// 		<div className="flex gap-5 w-full h-full">
// 			{/* Main Content */}
// 			<div className="flex flex-col space-y-4 h-full flex-1">
// 				{isLoading ? (
// 					<Skeleton className="h-48" />
// 				) : (
// 					isSuccess && (
// 						<Card>
// 							<CardHeader>
// 								<CardTitle>{groupData.title}</CardTitle>
// 							</CardHeader>
// 							<CardContent>
// 								<p>{groupData.description}</p>
// 							</CardContent>
// 						</Card>
// 					)
// 				)}

// 				{/* Replace below with posts or group discussions */}
// 				<Separator />
// 				{isLoading ? (
// 					[...Array(3)].map((_, index) => <Skeleton key={index} className="h-48" />)
// 				) : (
// 					<span>Group posts or content go here...</span>
// 				)}
// 			</div>

// 			{/* Sidebar */}
// 			<div className="flex flex-col space-y-4">
// 				{/* Group Stats Example */}
// 				{isSuccess && (
// 					<div>
// 						<h3>Group Stats</h3>
// 						<p>Members: {groupData.memberCount}</p>
// 					</div>
// 				)}

// 				{/* Action Buttons */}
// 				<Button variant="outline">Join Group</Button>
// 				<Button variant="solid">Leave Group</Button>
// 			</div>
// 		</div>
// 	);
// }
