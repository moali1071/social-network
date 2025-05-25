import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { IGroup } from "@/api/types";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useRequestsToJoin } from "@/api/endpoints/invitations/useRequestsToJoin";
import { useRouter } from "next/navigation";

interface Props {
	group: IGroup;
}

export default function GroupCard({ group }: Props) {
	const { user } = useAuth();
	const router = useRouter();
	const { mutate, isError, error, isSuccess } = useRequestsToJoin();

	const handleToJoinRequest = () => {
		if (user?.id) {
			mutate(
				{ userId: user.id, receiverId: user.id, groupId: group.id },
				{
					onError: (error: any) => {
						if (error) {
							toast.error("You have already sent a request to join this group.");
						}
					},
				},
			);
		}
	};

	return (
		<Card
			className={`${
				group.isMember || group.authorId === user?.id
					? "hover:cursor-pointer hover:shadow-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300"
					: "cursor-default bg-gray-300 dark:bg-gray-800 opacity-70"
			}`}
			onClick={() => (group.isMember || group.authorId === user?.id ? router.push(`/groups/${group.id}`) : undefined)}
		>
			<CardHeader className="flex flex-col pb-3">
				<CardTitle>{group.title}</CardTitle>
				<CardDescription>Created by {group.authorName}</CardDescription>
			</CardHeader>

			<CardContent className="text-sm">{group.description}</CardContent>

			<CardFooter className="flex flex-row justify-between pb-4">
				<div className="flex items-center gap-1">
					<i className="fa-solid fa-users fa-xs" />
					<p className="inline-block text-black text-sm dark:text-white">{group.memberCount}</p>
				</div>
				{group.authorId === user?.id ? (
					<div className="bg-gray-500 text-sm px-2 h-7 content-center rounded-md text-white cursor-default">Owner</div>
				) : group.isMember ? (
					<div className="bg-gray-500 text-sm px-2 h-7 content-center rounded-md text-white cursor-default">Member</div>
				) : (
					<div className="flex flex-col items-center">
						<Button
							className="text-md tracking-wider h-7"
							disabled={isSuccess || isError}
							variant="outline"
							onClick={handleToJoinRequest}
						>
							{isSuccess ? "Request Sent" : "Join"}
						</Button>
					</div>
				)}
			</CardFooter>
		</Card>
	);
}
