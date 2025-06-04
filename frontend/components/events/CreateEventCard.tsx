"use client";

import { Button } from "@/components/ui/button";
import { CreateEventBody, useEventCreate } from "@/api/endpoints/events/useEventCreate";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SubmitHandler, useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface CreateEventCardProps {
	groupId: number;
}

const formSchema = z.object({
	title: z
		.string()
		.min(1, {
			message: "Username/Email is required.",
		})
		.max(25, {
			message: "Title must be less than 25 characters.",
		}),
	description: z
		.string()
		.min(1, {
			message: "Description is required.",
		})
		.max(35, {
			message: "Description must be less than 35 characters.",
		}),
	startDate: z.string().min(1, {
		message: "Start date is required.",
	}),
	endDate: z.string().min(1, {
		message: "End date is required.",
	}),
});

export const CreateEventCard = (props: CreateEventCardProps) => {
	const { groupId } = props;

	const form = useForm<Omit<CreateEventBody, "groupId">>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			title: "",
			description: "",
			startDate: "",
			endDate: "",
		},
	});

	const { mutate, isPending } = useEventCreate({
		onError: () => {
			toast.error("Failed to create event.");
		},
		onSuccess: () => {
			toast.success("Event created successfully.");
			form.reset();
			queryClient.invalidateQueries({
				queryKey: ["events", groupId],
			});
		},
	});

	const queryClient = useQueryClient();

	const onSubmit: SubmitHandler<Omit<CreateEventBody, "groupId">> = async data => {
		mutate({ ...data, groupId });
	};

	return (
		<div>
			<Form {...form}>
				<form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
					<FormField
						control={form.control}
						name="title"
						render={({ field }) => (
							<FormItem>
								{/* <FormLabel>Event Title</FormLabel> */}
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
								{/* <FormLabel>Event Description</FormLabel> */}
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
								{/* <FormLabel>Start Date</FormLabel> */}
								<FormControl>
									<Input type="datetime-local" {...field} />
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
								{/* <FormLabel>End Date</FormLabel> */}
								<FormControl>
									<Input type="datetime-local" {...field} />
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
		</div>
	);
};
