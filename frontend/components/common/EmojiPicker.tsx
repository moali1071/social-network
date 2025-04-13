import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTheme } from "next-themes";
import emojiData from "@emoji-mart/data";
import Picker from "@emoji-mart/react";

interface EmojiPickerProps {
  onChange: ({ native }: { native: string }) => void;
  className?: string;
  icon?: React.ReactNode;
}

export const EmojiPicker = (props: EmojiPickerProps) => {
  const { onChange, icon, className } = props;

  const { theme } = useTheme();

  return (
    <Popover>
      <PopoverTrigger>
        {icon || (
          <i
            className={cn(
              "far fa-smile text-xl text-blue-500 cursor-pointer hover:text-blue-600 transition-colors",
              className,
            )}
          ></i>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-full p-0">
        <Picker
          data={emojiData}
          previewPosition="none"
          theme={theme}
          onEmojiSelect={({ native }: { native: string }) =>
            onChange({ native })
          }
        />
      </PopoverContent>
    </Popover>
  );
};
