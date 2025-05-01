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

{
	/* <Card>
			<CardContent
			className="relative pb-0 px-0 bg-blue-500 w-auto h-[9rem] flex justify-center items-center rounded-t-lg">
				<p className="text-gray-300">Group image</p>
				<div className="flex items-center justify-center gap-1 absolute right-2 bottom-1 rounded-full p-1">
					<i className="fa-solid fa-users fa-xs" />
					<p className="inline-block text-black text-sm dark:text-white">{group.memberCount}</p>
				</div>
			</CardContent>
			<CardHeader className="pb-0 pr-3">
				<div className="flex flex-row justify-between">
					<div className="flex flex-col gap-1">
						<CardTitle>{group.title}</CardTitle>
						<CardDescription>Created by {group.authorName}</CardDescription>
					</div>
					<div className="pb-5">
						{group.isMember ? (
							<div className="bg-slate-500 text-sm px-2 h-7 content-center rounded-md text-white">
								{group.authorId === user?.id ? "Owner" : "Member"}
							</div>
						) : (
							<Button className="text-md tracking-wider h-7" variant="outline">
								Join
							</Button>
						)}
					</div>
				</div>
			</CardHeader>
			<CardContent className="pt-1 pb-3 text-sm">{group.description}</CardContent>
		</Card>
	);
}

{
	/* <CardHeader className="gap-1">
				<CardTitle className="flex flex-row justify-between items-center">
					<p>Group Title</p>
					<Button className="text-md tracking-wide" variant="outline">
						Join
					</Button>
				</CardTitle>
				<CardDescription className="flex flex-row justify-between">
					<div>Group Description</div>
					<div className="flex items-center gap-1 pr-3">
						<i className="fa-solid fa-users" />
						<p className="inline-block">69</p>
					</div>
				</CardDescription>
			</CardHeader> */
}
