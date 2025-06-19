"use client";

import { Notification } from "@/components/notifications/Notification";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/common";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useMemo } from "react";
import { useFetchNotifications } from "@/api/endpoints/notifications/useFetchNotifications";
import { useInView } from "react-intersection-observer";

export default function NotificationsPage() {
	const { user } = useAuth();

	const { ref, inView } = useInView();

	const {
		data: notifsData,
		isLoading: notifsLoading,
		isSuccess: notifsSuccess,
		hasNextPage: notifsHasNextPg,
		fetchNextPage: fetchNextPageNotifs,
		isFetchingNextPage: fetchingNextPageNotifs,
	} = useFetchNotifications({
		userId: user?.id || 0,
		limit: 15,
	});

	useEffect(() => {
		if (inView && notifsHasNextPg) {
			fetchNextPageNotifs();
		}
	}, [inView, fetchNextPageNotifs, notifsHasNextPg]);

	const notifications = useMemo(() => notifsData?.pages.flatMap(page => page.notifications) || [], [notifsData]);

	console.log("Notifications data:", notifications);

	return (
		<>
			<Tabs className="flex flex-col gap-3" defaultValue="notifications">
				<TabsList>
					<TabsTrigger value="notifications">Notifications</TabsTrigger>
					<TabsTrigger value="requests">Requests</TabsTrigger>
				</TabsList>
				<TabsContent value="notifications">
					{notifsLoading ? (
						[...Array(12)].map((_, index) => (
							<div key={index} className="flex flex-row px-3 w-full items-center gap-5 py-5">
								<Skeleton className="rounded-full size-8" />
								<Skeleton className="h-4 w-[30rem]" />
							</div>
						))
					) : notifsSuccess && notifsData.pages.length > 0 ? (
						notifications.map((notification, index) => (
							<div key={notification.id} ref={index === (notifications.length || 0) - 3 ? ref : null}>
								<Notification notification={notification} />
								<Separator />
							</div>
						))
					) : (
						<span className="text-gray-500">No notifications</span>
					)}
					{fetchingNextPageNotifs && <Spinner className="mt-2 w-6 h-6 mx-auto" />}
				</TabsContent>
			</Tabs>
		</>
	);
}
