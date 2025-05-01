import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CreateEventsCard } from "../events/CreateEventsCard";
import { SendInvitationCard } from "../invitations/SendInvitationsCard";
import { Separator } from "@radix-ui/react-dropdown-menu";
import { useState } from "react";

export const EventsAndInvitationsTab = ({ groupId, senderId }: { groupId: number; senderId: number }) => {
	const [activeTab, setActiveTab] = useState<"event" | "invitation">("event");

	return (
		<Card className="w-full max-w-lg flex flex-col text-center">
			<CardHeader className="flex flex-row justify-between">
				<Button
					className={activeTab === "event" ? "default" : "ghost"}
					onClick={() => {
						setActiveTab("event");
					}}
				>
					Create an Event
				</Button>
				<Button
					className={activeTab === "invitation" ? "default" : "ghost"}
					onClick={() => {
						setActiveTab("invitation");
					}}
				>
					Invite a User
				</Button>
			</CardHeader>
			<Separator />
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
