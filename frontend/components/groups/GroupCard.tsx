import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
	status: "Owner" | "Member" | "Join";
}

export default function GroupCard({ status }: Props) {
	return (
		<Card>
			<CardContent className="pb-0 px-0 bg-blue-500 w-auto h-[10rem] flex justify-center items-center rounded-t-lg">
				<p className="text-gray-300">Group image</p>
			</CardContent>

			{/* <CardHeader className="gap-1">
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
			</CardHeader> */}

			<CardHeader>
				<div className="flex flex-row justify-between gap-3">
					<div className="flex flex-col justify-between pt-1 gap-3">
						<CardTitle>Group Title</CardTitle>
						<CardDescription>Group Description group to do something</CardDescription>
					</div>
					<div className="flex flex-col gap-3">
						{status === "Join" ? (
							<Button className="text-md tracking-wider h-7" variant="outline">
								Join
							</Button>
						) : (
							<div className="bg-slate-500 text-sm px-2 tracking-wide h-7 content-center rounded-md text-white">
								{status}
							</div>
						)}
						<CardDescription className="flex items-center justify-center gap-2">
							<i className="fa-solid fa-users" />
							<p className="inline-block">69</p>
						</CardDescription>
					</div>
				</div>
			</CardHeader>
		</Card>
	);
}
