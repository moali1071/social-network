import { CardDescription } from "../ui/card";
import { NotificationStruct } from "@/api/endpoints/notifications/useFetchNotifications";
import { UserAvatar } from "../common";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

interface Props {
	notification: NotificationStruct;
}

export const Notification = ({ notification }: Props) => {
	const router = useRouter();

	const content =
		notification[
			notification.type as
				| "chat"
				| "comment"
				| "follow_accepted"
				| "reaction"
				| "group_request_accepted"
				| "group_event"
		];
	const user = {
		id: content.user.id,
		name: content.user.name,
		nickname: content.user.nickname || "",
		profilePicture: content.user.profilePicture || "",
	};

	// TODO: Fetch group data to display group name in notifications
	// const { data } = useFetchGroup(
	// 	{
	// 		groupId: (content as IRequest["group_invite_accepted"]).groupId,
	// 	},
	// 	{
	// 		enabled: notification.type.startsWith("group"),
	// 	},
	// );

	let msg = "";
	let link = "";
	switch (notification.type) {
		case "chat":
			msg = `${user.name} sent you a message: '${
				notification.chat.message?.length > 50
					? `${notification.chat.message.slice(0, 50)}...`
					: notification.chat.message
			}'`;
			link = "/messages";
			break;
		case "comment":
			msg = `${user.name} commented on your post: '${
				notification.comment.content?.length > 50
					? `${notification.comment.content.slice(0, 50)}...`
					: notification.comment.content
			}'`;
			link = `/posts/${notification.comment.postId}`;
			break;
		case "reaction":
			if (notification.reaction.postId) {
				msg = `${user.name} reacted to your post.`;
				link = `/posts/${notification.reaction.postId}`;
			} else if (notification.reaction.commentId) {
				msg = `${user.name} reacted to your comment.`;
				// link = `/posts/${notification.reaction.postId}`; //TODO: get post id from comment
			} else {
				msg = `${user.name} reacted in a chat.`;
				link = "/messages";
			}
			break;
		case "follow_accepted":
			msg = `${user.name} started following you.`;
			link = `/profile/${user.id}`;
			break;
		case "group_request_accepted":
			msg = "Your group request was accepted.";
			link = `/groups/${notification.group_request_accepted.groupId}`;
			break;
		case "group_event":
			msg = `${user.name} created a group event: '${notification.group_event.title}'`;
			link = `/groups/${notification.group_event.groupId}`;
			break;
		default:
			return null;
	}

	return (
		<div className="flex flex-row items-center py-3 px-2 hover:cursor-pointer hover:bg-gray-50 hover:dark:bg-[rgb(11,11,13)]">
			<UserAvatar containerClassname="m-1 size-7" fallback={user.name} src={user.profilePicture} />
			<div className="flex flex-row items-center justify-between w-full" onClick={() => router.push(link)}>
				<p className="pl-2"> {msg} </p>
				<CardDescription className="text-xs">{dayjs(notification.updatedAt).fromNow()}</CardDescription>
			</div>
		</div>
	);
};
