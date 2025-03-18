import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";

interface UserAvatarProps {
	src?: string;
	loading?: boolean;
	fallback?: string;
	containerClassname?: string;
	avatarClassname?: string;
	skeletonClassname?: string;
}

export const UserAvatar = (props: UserAvatarProps) => {
	const { src, fallback, loading, containerClassname, avatarClassname, skeletonClassname } = props;

	const initials = (() => {
		if (!fallback) return null;

		const nameParts = fallback.split(" ");
		const initials = nameParts.map(part => part.charAt(0)).join("");
		return initials.toUpperCase();
	})();

	return (
		<div className={cn("relative mx-auto w-20 h-20 my-5", containerClassname)}>
			<Avatar className={cn("w-full h-full", avatarClassname)}>
				{src ? (
					<AvatarImage src={src} />
				) : !src && loading ? (
					<Skeleton className={cn("w-full h-full", skeletonClassname)} />
				) : (
					<AvatarFallback>{fallback ? initials : <i className="fas fa-user fa-xl"></i>}</AvatarFallback>
				)}
			</Avatar>
		</div>
	);
};
