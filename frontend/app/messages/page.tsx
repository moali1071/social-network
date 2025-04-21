import { Separator } from "@/components/ui/separator";
import Message from "@/components/messages/Message";

export default function Messages() {
	return (
		<div className="overflow-hidden">
			<h1 className="text-2xl pl-3 pb-2">Messages</h1>
			<Separator className="h-[3px]" />
			<Message />
			<Message />
			<Message />
			<Message />
		</div>
	);
}
