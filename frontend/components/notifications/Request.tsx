import { CardDescription } from "@/components/ui/card";
import { RequestButton } from "./RequestButton";
import { RequestStruct } from "@/api/endpoints/notifications/useFetchRequests";
import { UserAvatar } from "@/components/common";
import dayjs from "dayjs";
import Link from "next/link";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

interface Props {
	request: RequestStruct;
}

export const Request = ({ request }: Props) => {
	const content = request[request.type as "follow_pending" | "group_request_pending" | "group_invite_pending"];
	const user = {
		id: content.user.id,
		name: content.user.name,
		nickname: content.user.nickname || "",
		profilePicture: content.user.profilePicture || "",
	};

	return (
		<div className="flex flex-row items-center py-3 px-2 hover:bg-gray-50 hover:dark:bg-[rgb(11,11,13)]">
			<UserAvatar containerClassname="m-1 size-7" fallback={user.name} src={user.profilePicture} />
			<div className="flex flex-row items-center justify-between w-full">
				{request.type === "follow_pending" ? (
					<p className="pl-2">
						<Link className="font-bold hover:text-blue-400" href={`/profile/${user.id}`}>
							{user.name}
						</Link>{" "}
						wants to follow you.
					</p>
				) : request.type === "group_request_pending" ? (
					<p className="pl-2">
						<Link className="font-bold hover:text-blue-400" href={`/profile/${user.id}`}>
							{user.name}
						</Link>{" "}
						has requested to join your{" "}
						<Link className="italic hover:text-blue-400" href={`/groups/${request.group_request_pending.groupId}`}>
							group.
						</Link>
					</p>
				) : (
					<p className="pl-2">
						<Link className="font-bold hover:text-blue-400" href={`/profile/${user.id}`}>
							{user.name}
						</Link>{" "}
						has invited you to join their{" "}
						<Link className="italic hover:text-blue-400" href={`/groups/${request.group_invite_pending.groupId}`}>
							group.
						</Link>
					</p>
				)}
				<div className="flex flex-row items-center gap-2">
					<RequestButton type="accept" />
					<RequestButton type="reject" />
					<CardDescription className="text-xs pl-2">{dayjs(request.createdAt).fromNow()}</CardDescription>
				</div>
			</div>
		</div>
	);
};
