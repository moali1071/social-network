"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DayPickerSingleProps } from "react-day-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useMemo, useState } from "react";
import dayjs from "dayjs";

interface DatePickerProps extends Omit<DayPickerSingleProps, "mode"> {}

export const DatePicker = (props: DatePickerProps) => {
	const { selected } = props;

	const [open, setOpen] = useState(false);
	const [date, setDate] = useState<Date | undefined>(selected);

	const formattedDate = useMemo(() => {
		if (!date) return;

		return dayjs(date).format("MMMM DD, YYYY");
	}, [date]);

	return (
		<Popover open={open}>
			<PopoverTrigger asChild>
				{date ? (
					<Button
						className={cn("w-[240px] justify-between font-normal")}
						variant={"outline"}
						onClick={() => setOpen(!open)}
					>
						<div className="flex items-center gap-2">
							<CalendarIcon />
							{formattedDate}
						</div>
						<i
							className="fas fa-times ml-2 hover:text-gray-300 transition-colors"
							onClick={e => {
								e.stopPropagation();
								setDate(undefined);
							}}
						/>
					</Button>
				) : (
					<Button
						className={cn("w-[240px] justify-start font-normal", !date && "text-gray-300")}
						variant={"outline"}
						onClick={() => setOpen(!open)}
					>
						<CalendarIcon />
						<span>Pick a date</span>
					</Button>
				)}
			</PopoverTrigger>
			<PopoverContent align="start" className="w-auto p-0">
				<Calendar
					mode="single"
					selected={date}
					initialFocus
					onSelect={date => {
						setDate(date);
						setOpen(false);
					}}
					{...props}
				/>
			</PopoverContent>
		</Popover>
	);
};
