"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateEvents } from "@/api/endpoints/events/useCreateEvents";
import { useState } from "react";
import { toast } from "sonner";

export const CreateEventsCard = ({ groupId }: { groupId: number }) => {
	const { mutate, isPending, isError, error } = useCreateEvents();

	const titleLimit = 25;
	const descriptionLimit = 35;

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
			toast.error("All fields must be filled.");
			return;
		}

		mutate(eventDataFixed, {
			onSuccess: () => {
				alert("Event created successfully!");
			},
			onError: err => console.error("Error Creating Event", err),
		});
	};

	return (
		<div className="flex justify-center items-center">
			<form className="space-y-4 w-full" onSubmit={handleSubmit}>
				<Input
					className="w-full"
					maxLength={titleLimit}
					placeholder="Event Title"
					type="text"
					onChange={e => setEventData({ ...eventData, title: e.target.value })}
				/>
				<Textarea
					className="w-full"
					maxLength={descriptionLimit}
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
					<Button className="flex flex-col items-center space-y-3 w-2/3" disabled={isPending} type="submit">
						{isPending ? "Creating..." : "Create Event"}
					</Button>
				</CardFooter>

				{isError && <p className="text-red-500">{error.message}</p>}
			</form>
		</div>
	);
};
