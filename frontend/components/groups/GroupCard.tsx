import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { IGroup } from "@/api/types";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface Props {
	group: IGroup;
}

export default function GroupCard({ group }: Props) {
	const { user } = useAuth();
	const router = useRouter();
	return (
		<Card onClick={() => router.push(`/groups/${group.id}`)}>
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
				{group.isMember ? (
					<div className="bg-slate-500 text-sm px-2 h-7 content-center rounded-md text-white">
						{group.authorId === user?.id ? "Owner" : "Member"}
					</div>
				) : (
					<Button className="text-md tracking-wider h-7" variant="outline">
						Join
					</Button>
				)}
			</CardFooter>
		</Card>
	);
}
