import { Button, ButtonProps } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "../ui/input";
import { SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/contexts/AuthContext";
import { useCreateGroups } from "@/api/endpoints/groups";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface CreateGroupDialogProps {
	buttonProps?: ButtonProps;
	buttonContent?: React.ReactNode;
}

const formSchema = z.object({
	title: z.string().min(1, {
		message: "Title is required.",
	}),
	description: z.string().min(1, {
		message: "Description is required.",
	}),
});

export const CreateGroupDialog = (props: CreateGroupDialogProps) => {
	const { buttonContent, buttonProps } = props;

	const { user } = useAuth();

	const [open, setOpen] = useState(false);

	const queryClient = useQueryClient();

	const form = useForm<{
		title: string;
		description: string;
	}>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			title: "",
			description: "",
		},
	});

	const { mutate, isPending } = useCreateGroups({
		onError: () => {
			toast.error("Failed to create group.");
		},
		onSuccess: () => {
			queryClient.refetchQueries({ queryKey: ["groups", user?.id] });
			queryClient.refetchQueries({ queryKey: ["groups", "joined", user?.id] });
			toast.success("Group created successfully.");
			setOpen(false);
		},
	});

	const onSubmit: SubmitHandler<{
		title: string;
		description: string;
	}> = async data => {
		mutate({ ...data, authorId: user?.id || 0 });
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<Tooltip>
				<TooltipTrigger asChild>
					<DialogTrigger asChild>
						<Button
							className="fixed bottom-4 right-4 z-10 w-14 h-14 rounded-full flex items-center justify-center"
							{...buttonProps}
						>
							{buttonContent || <i className="fa-solid fa-plus"></i>}
						</Button>
					</DialogTrigger>
				</TooltipTrigger>
				<TooltipContent>
					<p>Create a new group</p>
				</TooltipContent>
			</Tooltip>

			<DialogContent>
				<DialogHeader>
					<DialogTitle>Create a Group</DialogTitle>
				</DialogHeader>

				<Form {...form}>
					<form className="space-y-8" onSubmit={form.handleSubmit(onSubmit)}>
						<FormField
							control={form.control}
							name="title"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Title</FormLabel>
									<FormControl>
										<Input placeholder="Enter group title" {...field} />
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
									<FormLabel>Description</FormLabel>
									<FormControl>
										<Input placeholder="Enter group description" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<Button loading={isPending} type="submit">
							Create Group
						</Button>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};
