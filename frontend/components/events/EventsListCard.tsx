import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "../ui/separator";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useEventsGoing, useEventsNotGoing } from "@/api/endpoints/events";
import { useFetchEvents } from "@/api/endpoints/events/useFetchEvents";
import { useQueryClient } from "@tanstack/react-query";
import { UserAvatar } from "../common";
import { useState } from "react";
import dayjs from "dayjs";

interface EventsListCardProps {
	groupId: number;
}

export const EventsListCard = (props: EventsListCardProps) => {
	const { groupId } = props;

	const { user } = useAuth();

	const [open, setOpen] = useState(false);

	const queryClient = useQueryClient();

	const {
		data: eventsData,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchEvents({ groupId, limit: 10, offset: 0 });

	const { mutate: markGoing } = useEventsGoing({
		onError: () => {
			toast.error("Failed to mark as going");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["group", "events"] });
			toast.success("Marked as going!");
		},
	});
	const { mutate: markNotGoing } = useEventsNotGoing();

	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle className="text-lg font-bold">Upcoming Events</CardTitle>
			</CardHeader>
			<CardContent>
				{eventsData?.pages.flatMap(page => page.events).length === 0 ? (
					<div>
						<p className="text-gray-400">No events available</p>
					</div>
				) : (
					eventsData?.pages.map((page, index) => (
						<div key={index} className="space-y-4">
							{page.events.map(event => (
								<Dialog key={event.id} open={open} onOpenChange={() => setOpen(!open)}>
									<DialogTrigger asChild>
										<button
											className="p-4 border flex flex-col items-start gap-4 rounded-lg w-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
											type="button"
										>
											<div className="flex flex-col items-start gap-1">
												<h3 className="text-md font-semibold">{event.title}</h3>
												<p className="text-sm text-gray-400">{event.description}</p>
											</div>

											<div className="flex items-center w-full gap-2">
												<i className="fa-solid fa-calendar-days dark:text-gray-400"></i>
												<p className="text-sm dark:text-gray-400">
													{dayjs(event.startDate).isSame(dayjs(event.endDate), "day")
														? dayjs(event.startDate).format("MMM D, YYYY")
														: `${dayjs(event.startDate).format("MMM D, YYYY")} - ${dayjs(event.endDate).format("MMM D, YYYY")}`}
												</p>

												<i className="fa-solid fa-chevron-right text-gray-400 ml-auto"></i>
											</div>
										</button>
									</DialogTrigger>
									<DialogContent>
										<DialogHeader>
											<DialogTitle>{event.title}</DialogTitle>
											<DialogDescription>{event.description}</DialogDescription>
										</DialogHeader>

										<div className="grid grid-cols-[1fr_1fr]">
											<div>
												<i className="fa-solid fa-calendar-days dark:text-gray-400"></i>
												<span className="ml-2 text-sm dark:text-gray-400">
													{dayjs(event.startDate).isSame(dayjs(event.endDate), "day")
														? dayjs(event.startDate).format("MMM D, YYYY")
														: `${dayjs(event.startDate).format("MMM D, YYYY")} - ${dayjs(event.endDate).format("MMM D, YYYY")}`}
												</span>
											</div>

											<div>
												<i className="fa-solid fa-clock dark:text-gray-400"></i>
												<span className="ml-2 text-sm dark:text-gray-400">
													{dayjs(event.startDate).format("h:mm A")} - {dayjs(event.endDate).format("h:mm A")}
												</span>
											</div>
										</div>

										<div className="py-2 flex items-center gap-4">
											<span className="text-sm font-bold">Created by</span>
											<div className="flex items-center gap-2">
												<UserAvatar
													containerClassname="mx-0 my-0 w-8 h-8"
													fallback={event.author.name}
													src={event.author.profilePicture}
												/>
												<span className="text-sm dark:text-gray-400">{event.author.name}</span>
											</div>
										</div>

										<div>
											<span className="text-sm font-bold">Going</span>
											<Separator className="my-2" />

											<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
												{event.users.filter(user => user.status === "Going").length > 0 ? (
													event.users
														.filter(user => user.status === "Going")
														.map(user => (
															<div key={user.id}>
																<UserAvatar
																	containerClassname="mx-0 my-0 w-8 h-8"
																	fallback={user.name}
																	src={user.profilePicture}
																/>
															</div>
														))
												) : (
													<p className="text-gray-400">No one is going yet</p>
												)}
											</div>
										</div>

										<div>
											<span className="text-sm font-bold">Not Going</span>
											<Separator className="my-2" />

											<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
												{event.users.filter(user => user.status === "Not Going").length > 0 ? (
													event.users
														.filter(user => user.status === "Not Going")
														.map(user => (
															<div key={user.id}>
																<UserAvatar
																	containerClassname="mx-0 my-0 w-8 h-8"
																	fallback={user.name}
																	src={user.profilePicture}
																/>
															</div>
														))
												) : (
													<p className="text-gray-400">No one is not going yet</p>
												)}
											</div>
										</div>

										{user?.id !== event.author.id && (
											<div className="flex items-center py-2">
												<Button
													className="rounded-br-none rounded-tr-none min-w-28 max-w-28"
													variant="blue"
													onClick={() => markGoing({ eventId: event.id, userId: user?.id || 0 })}
												>
													Going
												</Button>

												<Button
													className="rounded-bl-none rounded-tl-none min-w-28 max-w-28"
													variant="destructive"
													onClick={() => markNotGoing({ eventId: event.id, userId: user?.id || 0 })}
												>
													Not Going
												</Button>
											</div>
										)}
									</DialogContent>
								</Dialog>
							))}
						</div>
					))
				)}
			</CardContent>
		</Card>
	);
};
