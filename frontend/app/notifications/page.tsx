"use client";

import { Notification } from "@/components/notifications/Notification";
import { Request } from "@/components/notifications/Request";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/common";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useMemo } from "react";
import { useFetchNotifications } from "@/api/endpoints/notifications/useFetchNotifications";
import { useFetchRequests } from "@/api/endpoints/notifications/useFetchRequests";
import { useInView } from "react-intersection-observer";

export default function NotificationsPage() {
	const { user } = useAuth();

	const { ref, inView } = useInView();

	const { ref: reqsRef, inView: reqsInView } = useInView();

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

	const {
		data: reqsData,
		isLoading: reqsLoading,
		isSuccess: reqsSuccess,
		hasNextPage: reqsHasNextPg,
		fetchNextPage: fetchNextPageReqs,
		isFetchingNextPage: fetchingNextPageReqs,
	} = useFetchRequests({
		userId: user?.id || 0,
		limit: 15,
	});

	useEffect(() => {
		if (inView && notifsHasNextPg) {
			fetchNextPageNotifs();
		}
	}, [inView, fetchNextPageNotifs, notifsHasNextPg]);

	useEffect(() => {
		if (reqsInView && reqsHasNextPg) {
			fetchNextPageReqs();
		}
	}, [reqsInView, fetchNextPageReqs, reqsHasNextPg]);

	const notifications = useMemo(() => notifsData?.pages.flatMap(page => page.notifications) || [], [notifsData]);
	const requests = useMemo(() => reqsData?.pages.flatMap(page => page.requests) || [], [reqsData]);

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
				<TabsContent value="requests">
					{reqsLoading ? (
						[...Array(12)].map((_, index) => (
							<div key={index} className="flex flex-row px-3 w-full items-center gap-5 py-5">
								<Skeleton className="rounded-full size-8" />
								<Skeleton className="h-4 w-[30rem]" />
							</div>
						))
					) : reqsSuccess && reqsData.pages.length > 0 ? (
						requests.map((request, index) => (
							<div key={request.id} ref={index === (requests.length || 0) - 3 ? reqsRef : null}>
								<Request request={request} />
								<Separator />
							</div>
						))
					) : (
						<span className="text-gray-500">No pending requests</span>
					)}
					{fetchingNextPageReqs && <Spinner className="mt-2 w-6 h-6 mx-auto" />}
				</TabsContent>
			</Tabs>
		</>
	);
}
