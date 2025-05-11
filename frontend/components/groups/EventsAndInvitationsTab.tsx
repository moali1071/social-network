import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CreateEventsCard } from "../events/CreateEventsCard";
import { SendInvitationCard } from "../invitations/SendInvitationsCard";
import { Separator } from "@radix-ui/react-dropdown-menu";
import { useState } from "react";

export const EventsAndInvitationsTab = ({ groupId, senderId }: { groupId: number; senderId: number }) => {
	const [activeTab, setActiveTab] = useState<"event" | "invitation">("event");

	return (
		<Card className="w-full max-w-lg flex flex-col text-center max-h-[384px] min-h-[384px]">
			<CardHeader className="flex flex-col">
				<div className="flex w-full rounded-lg overflow-hidden border border-gray-400">
					<div
						className={`w-1/2 py-2 text-center cursor-pointer transition-all hover:bg-gray-400 dark:hover:bg-gray-900 ${
							activeTab === "event" ? "bg-gray-300 dark:bg-gray-800" : "bg-gray-200 dark:bg-gray-600"
						}`}
						onClick={() => setActiveTab("event")}
					>
						Create an Event
					</div>
					<div
						className={`w-1/2 py-2 text-center cursor-pointer transition-all border-l border-gray-400 hover:bg-gray-400 dark:hover:bg-gray-900 
							${activeTab === "invitation" ? "bg-gray-300 dark:bg-gray-800" : "bg-gray-200 dark:bg-gray-600"}`}
						onClick={() => setActiveTab("invitation")}
					>
						Invite a User
					</div>
				</div>
			</CardHeader>
			<CardContent className="w-full">
				{activeTab === "event" ? (
					<CreateEventsCard groupId={groupId} />
				) : (
					<SendInvitationCard groupId={groupId} senderId={senderId} />
				)}
			</CardContent>
		</Card>
	);
};
