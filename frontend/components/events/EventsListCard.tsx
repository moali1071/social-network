"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "../common";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useEventsGoing } from "@/api/endpoints/events/useEventsGoing";
import { useEventsNotGoing } from "@/api/endpoints/events/useEventsNotGoing";
import { useFetchEvents } from "@/api/endpoints/events/useFetchEvents";
import { useInView } from "react-intersection-observer";
import { useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";

export const EventsListCard = ({ groupId }: { groupId: number }) => {
	const { ref, inView } = useInView();
	const { user } = useAuth();
	const queryClient = useQueryClient();

	const {
		data: eventsData,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchEvents({ groupId, limit: 10, offset: 0 });

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage, hasNextPage]);

	const { mutate: markGoing } = useEventsGoing();
	const { mutate: markNotGoing } = useEventsNotGoing();

	const handleGoingClick = (eventId: number) => {
		if (!user) {
			console.error("User is not authenticated");
			return;
		}
		markGoing(
			{ eventId, userId: user.id },
			{
				onError: error => {
					console.error("Error marking as going:", error);
				},
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ["group", "events"] });
				},
			},
		);
	};

	const handleNotGoingClick = (eventId: number) => {
		if (!user) {
			console.error("User is not authenticated");
			return;
		}
		markNotGoing(
			{ eventId, userId: user.id },
			{
				onError: error => {
					console.error("Error marking as going:", error);
				},
				onSuccess: () => {
					queryClient.invalidateQueries({ queryKey: ["group", "events"] });
				},
			},
		);
	};

	return (
		<Card className="w-full max-w-lg flex flex-col text-center">
			<CardHeader className="flex flex-col items-center">
				<CardTitle className="text-lg font-bold">Group Events</CardTitle>
			</CardHeader>
			<CardContent className="w-full max-h-[455px] overflow-y-auto">
				{eventsData?.pages.flatMap(page => page.events).length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full">
						<p className="text-gray-500">No events available</p>
						<p className="text-gray-500">Please check back later.</p>
					</div>
				) : (
					eventsData?.pages.flatMap(page =>
						page.events.map((event, index) => {
							const isLastEvent = index === page.events.length - 3;

							return (
								<div key={event.eventId} ref={isLastEvent ? ref : null} className="p-3 border-b border-gray-300">
									<p className="text-lg font-semibold">{event.title}</p>

									<p className="text-gray-600 line-clamp-2">{event.description}</p>

									<div className="flex w-full justify-center items-center text-sm text-white-500 mt-2">
										<span>
											{dayjs(event.startAt).format("DD/MM/YYYY HH:mm")}
											<span className="text-md font-semibold"> to </span>
											{dayjs(event.endAt).format("DD/MM/YYYY HH:mm")}
										</span>
									</div>

									<div className="flex items-center space-x-6 mt-3">
										<Button className="w-full" onClick={() => handleGoingClick(event.eventId)}>
											Going
										</Button>
										<span className="text-green-600 text-2xl font-bold">{event.goingCount}</span>

										<Button className="w-full" onClick={() => handleNotGoingClick(event.eventId)}>
											Not Going
										</Button>
										<span className="text-red-600 text-2xl font-bold">{event.notGoingCount}</span>
									</div>
								</div>
							);
						}),
					)
				)}

				{isFetchingNextPage && (
					<div className="py-2 flex justify-center">
						<Spinner className="w-6 h-6" />
					</div>
				)}
			</CardContent>
		</Card>
	);
};
