import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GroupCard from "@/components/groups/GroupCard";

export default function page() {
	return (
		<>
			<Tabs className="flex flex-col gap-3" defaultValue="all">
				<TabsList>
					<TabsTrigger value="all">All Groups</TabsTrigger>
					<TabsTrigger value="joined">My Groups</TabsTrigger>
				</TabsList>
				<TabsContent value="all">
					<div className="grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-4 3xl:grid-cols-5">
						<GroupCard status="Join" />
						<GroupCard status="Join" />
						<GroupCard status="Join" />
						<GroupCard status="Join" />
						<GroupCard status="Join" />
					</div>
				</TabsContent>
				<TabsContent value="joined">
					<div className="grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-4 3xl:grid-cols-5">
						<GroupCard status="Member" />
						<GroupCard status="Owner" />
					</div>
				</TabsContent>
			</Tabs>
		</>
	);
}
