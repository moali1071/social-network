import { Button, ButtonProps } from "@/components/ui/button";
import { CreateEventForm } from "./CreateEventForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TooltipContentProps } from "@radix-ui/react-tooltip";
import { useState } from "react";

interface CreateEventDialogProps {
	groupId: number;
	buttonProps?: ButtonProps;
	buttonContent?: React.ReactNode;
	tooltipContentProps?: TooltipContentProps;
}

export const CreateEventDialog = (props: CreateEventDialogProps) => {
	const { groupId, buttonContent, buttonProps, tooltipContentProps } = props;

	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<Tooltip>
				<TooltipTrigger asChild>
					<DialogTrigger asChild>
						<Button
							className="fixed bottom-4 left-[17rem] z-10 w-14 h-14 rounded-full flex items-center justify-center"
							{...buttonProps}
						>
							{buttonContent || <i className="fa-solid fa-plus"></i>}
						</Button>
					</DialogTrigger>
				</TooltipTrigger>
				<TooltipContent {...tooltipContentProps}>
					<p>Create an Event</p>
				</TooltipContent>
			</Tooltip>

			<DialogContent>
				<DialogHeader>
					<DialogTitle>Create Event</DialogTitle>
				</DialogHeader>
				<CreateEventForm groupId={groupId} onSuccess={() => setOpen(false)} />
			</DialogContent>
		</Dialog>
	);
};
