"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateEvents } from "@/api/endpoints/events/useCreateEvents";
import { useState } from "react";

export const CreateEventsCard = ({ groupId }: { groupId: number }) => {
	const { mutate, isPending, isError, error } = useCreateEvents();

	const [eventData, setEventData] = useState({
		groupId,
		title: "",
		description: "",
		startAt: "",
		endAt: "",
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const eventDataFixed = {
			...eventData,
			groupId: Number(eventData.groupId),
		};
		if (!eventData.title || !eventData.description || !eventData.startAt || !eventData.endAt) {
			console.error("All fields must be filled.");
			return;
		}

		mutate(eventDataFixed, {
			onError: err => console.error("Error Creating Event", err),
		});
	};

	return (
		<Card className="w-full max-w-lg flex flex-col text-center">
			<CardHeader className="flex flex-col items-center">
				<CardTitle className="text-lg font-bold">Create an Event</CardTitle>
			</CardHeader>
			<CardContent className="w-full">
				<form className="space-y-4 w-full" onSubmit={handleSubmit}>
					<Input
						className="w-full"
						placeholder="Event Title"
						type="text"
						onChange={e => setEventData({ ...eventData, title: e.target.value })}
					/>
					<Textarea
						className="w-full"
						placeholder="Event Description"
						onChange={e => setEventData({ ...eventData, description: e.target.value })}
					/>
					<div className="flex flex-col items-center space-y-3 w-full">
						<Input
							className="w-full text-center justify-center"
							type="datetime-local"
							onChange={e => {
								const formattedDate = new Date(e.target.value).toISOString();
								setEventData({ ...eventData, startAt: formattedDate });
							}}
						/>
						<Input
							className="w-full text-center justify-center"
							type="datetime-local"
							onChange={e => {
								const formattedDate = new Date(e.target.value).toISOString();
								setEventData({ ...eventData, endAt: formattedDate });
							}}
						/>
					</div>

					<CardFooter className="flex flex-col items-center space-y-3 w-full">
						<Button className="flex flex-col items-center space-y-3 w-full" disabled={isPending} type="submit">
							{isPending ? "Creating..." : "Create Event"}
						</Button>
					</CardFooter>

					{isError && <p className="text-red-500">{error.message}</p>}
				</form>
			</CardContent>
		</Card>
	);
};
