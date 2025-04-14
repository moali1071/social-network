"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DayPickerSingleProps } from "react-day-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useMemo, useState } from "react";
import dayjs from "dayjs";

interface DatePickerProps extends Omit<DayPickerSingleProps, "mode"> {
	onChange?: (date: Date) => void;
	placeholder?: string;
	defaultValue?: Date;
}

export const DatePicker = (props: DatePickerProps) => {
	const { selected, onChange, placeholder, defaultValue } = props;

	const [open, setOpen] = useState(false);
	const [date, setDate] = useState<Date | undefined>(selected || defaultValue);

  const formattedDate = useMemo(() => {
    if (!date) return;

    return dayjs(date).format("MMMM DD, YYYY");
  }, [date]);

  const handleChange = (date: Date) => {
    onChange?.(date);
    setDate(date);
    setOpen(false);
  };

  return (
    <Popover open={open}>
      <PopoverTrigger asChild>
        {date ? (
          <Button
            className="flex w-full justify-between"
            variant={"outline"}
            onClick={() => setOpen(!open)}
          >
            <div className="flex items-center gap-2">
              <CalendarIcon />
              {formattedDate}
            </div>
            <i
              className="fas fa-times hover:text-gray-300 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setDate(undefined);
              }}
            />
          </Button>
        ) : (
          <Button
            className={cn(
              "flex w-full justify-start",
              !date && "text-zinc-400",
            )}
            variant={"outline"}
            onClick={() => setOpen(!open)}
          >
            <CalendarIcon />
            <span>{placeholder || "Select a date"}</span>
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date}
          initialFocus
          onSelect={(date) => {
            if (!date) return;
            handleChange(date);
          }}
          {...props}
        />
      </PopoverContent>
    </Popover>
  );
};
