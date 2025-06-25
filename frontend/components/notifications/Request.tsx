import { CardDescription } from "@/components/ui/card";
import { IRequest } from "@/api/endpoints/notifications/useFetchRequests";
import { RequestButton } from "./RequestButton";
import { useFetchGroup } from "@/api/endpoints/groups/useFetchGroup";
import { UserAvatar } from "@/components/common";
import dayjs from "dayjs";
import Link from "next/link";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

interface Props {
	request: IRequest;
}

const RequestContent = ({
	type,
	content,
}: {
	type: string;
	content: IRequest["follow_pending"] | IRequest["group_invite_pending"] | IRequest["group_request_pending"];
}) => {
	const { data } = useFetchGroup(
		{
			groupId: (content as IRequest["group_invite_pending"] | IRequest["group_request_pending"]).groupId,
		},
		{
			enabled: type.startsWith("group"),
		},
	);

	switch (type) {
		case "follow_pending":
			return (
				<p className="pl-2">
					<Link className="font-bold hover:text-blue-400" href={`/profile/${content.user.id}`}>
						{content.user.name}
					</Link>{" "}
					wants to follow you.
				</p>
			);
		case "group_request_pending":
			return (
				<p className="pl-2">
					<Link className="font-bold hover:text-blue-400" href={`/profile/${content.user.id}`}>
						{content.user.name}
					</Link>{" "}
					has requested to join your group:{" "}
					<Link
						className="italic hover:text-blue-400"
						href={`/groups/${(content as IRequest["group_invite_pending"]).groupId}`}
					>
						{data?.group.title}
					</Link>
				</p>
			);
		case "group_invite_pending":
			return (
				<p className="pl-2">
					<Link className="font-bold hover:text-blue-400" href={`/profile/${content.user.id}`}>
						{content.user.name}
					</Link>{" "}
					has invited you to join their group: {data?.group.title}
				</p>
			);
		default:
			return null;
	}
};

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
				<RequestContent content={content} type={request.type} />

				<div className="flex flex-row items-center gap-2 pl-5">
					<RequestButton
						receiverId={request.receiverId}
						requestId={request.groupRequestId}
						requestType={request.type}
						type="accept"
					/>
					<RequestButton requestId={request.groupRequestId} requestType={request.type} type="reject" />

					<CardDescription className="text-xs pl-2">{dayjs(request.createdAt).fromNow()}</CardDescription>
				</div>
			</div>
		</div>
	);
};
