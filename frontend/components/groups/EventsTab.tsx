import { CreateEventDialog, EventCard } from "../events";
import { Spinner } from "../common";
import { useEffect } from "react";
import { useFetchGroupEvents } from "@/api/endpoints/groups/events";
import { useInView } from "react-intersection-observer";
import { useIsMobile } from "@/hooks/use-mobile";

interface EventsTabProps {
	groupId: number;
}

export const EventsTab = (props: EventsTabProps) => {
	const { groupId } = props;

	const isMobile = useIsMobile();

	const {
		data: eventsData,
		hasNextPage,
		isLoading,
		isFetchingNextPage,
		fetchNextPage,
	} = useFetchGroupEvents({ groupId, limit: 10, offset: 0 });

	const { ref, inView } = useInView();

	useEffect(() => {
		if (inView && hasNextPage) {
			fetchNextPage();
		}
	}, [inView, hasNextPage, fetchNextPage]);

	if (isLoading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<Spinner />
			</div>
		);
	}

	const events = eventsData?.pages.flatMap(page => page.events) || [];

	return (
		<div>
			{isMobile && (
				<CreateEventDialog
					buttonContent={
						<div className="flex items-center gap-2">
							<i className="fa-solid fa-plus"></i>
							<span>Create Event</span>
						</div>
					}
					buttonProps={{ className: "w-full mb-4" }}
					groupId={groupId}
				/>
			)}

			<div className="flex flex-col gap-4">
				{eventsData?.pages.flatMap(page => page.events).length === 0 ? (
					<p className="text-gray-400">No events available</p>
				) : (
					eventsData?.pages
						.flatMap(page => page.events)
						.map((event, index) => (
							<div key={event.id} ref={index === (events.length || 0) - 5 ? ref : null}>
								<EventCard event={event} />
							</div>
						))
				)}
			</div>

			{isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}

			{!isMobile && <CreateEventDialog groupId={groupId} tooltipContentProps={{ side: "right" }} />}
		</div>
	);
};
