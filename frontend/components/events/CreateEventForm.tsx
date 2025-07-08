"use client";

import { Button } from "@/components/ui/button";
import { CreateGroupEventBody, useGroupEventCreate } from "@/api/endpoints/groups/events/useGroupEventCreate";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SubmitHandler, useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface CreateEventFormProps {
	groupId: number;
	onSuccess?: () => void;
}

const formSchema = z.object({
	title: z.string().min(1, {
		message: "Username/Email is required.",
	}),
	description: z.string().min(1, {
		message: "Description is required.",
	}),
	startDate: z.string().min(1, {
		message: "Start date is required.",
	}),
	endDate: z.string().min(1, {
		message: "End date is required.",
	}),
});

export const CreateEventForm = (props: CreateEventFormProps) => {
	const { groupId, onSuccess } = props;

	const { user } = useAuth();

	const form = useForm<Omit<CreateGroupEventBody, "groupId" | "authorId">>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			title: "",
			description: "",
			startDate: "",
			endDate: "",
		},
	});

	const { mutate, isPending } = useGroupEventCreate(
		{ groupId: Number(groupId) },
		{
			onError: () => {
				toast.error("Failed to create event.");
			},
			onSuccess: () => {
				toast.success("Event created successfully.");
				form.reset();
				queryClient.invalidateQueries({
					queryKey: ["group", "events", groupId],
				});
				onSuccess?.();
			},
		},
	);

	const queryClient = useQueryClient();

	const toRFC3339 = (value: string) => {
		if (!value) return "";
		const date = new Date(value);
		return date.toISOString();
	};

	const onSubmit: SubmitHandler<Omit<CreateGroupEventBody, "groupId" | "authorId">> = async data => {
		mutate({
			...data,
			authorId: user?.id || 0,
			startDate: toRFC3339(data.startDate),
			endDate: toRFC3339(data.endDate),
		});
	};

	const todayISOString = new Date().toISOString().slice(0, 16);

	const startDate = form.watch("startDate");

	return (
		<Form {...form}>
			<form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
				<FormField
					control={form.control}
					name="title"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Event Title</FormLabel>
							<FormControl>
								<Input className="w-full" placeholder="Event Title" type="text" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="description"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Event Description</FormLabel>
							<FormControl>
								<Textarea className="w-full resize-none" placeholder="Event Description" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="startDate"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Start Date</FormLabel>
							<FormControl>
								<Input type="datetime-local" {...field} min={todayISOString} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="endDate"
					render={({ field }) => (
						<FormItem>
							<FormLabel>End Date</FormLabel>
							<FormControl>
								<Input type="datetime-local" {...field} min={startDate || todayISOString} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<Button className="w-full" disabled={isPending} type="submit">
					{isPending ? "Creating..." : "Create Event"}
				</Button>
			</form>
		</Form>
	);
};
