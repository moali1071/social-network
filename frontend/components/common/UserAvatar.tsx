import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Skeleton } from "../ui/skeleton";

interface UserAvatarProps {
	src?: string;
	loading?: boolean;
	fallback?: string;
}

export const UserAvatar = (props: UserAvatarProps) => {
	const { src, fallback, loading } = props;

	const initials = (() => {
		if (!fallback) return null;

		const nameParts = fallback.split(" ");
		const initials = nameParts.map(part => part.charAt(0)).join("");
		return initials.toUpperCase();
	})();

	return (
		<div className="relative mx-auto w-20 h-20 my-5">
			<Avatar className="w-full h-full">
				{src ? (
					<AvatarImage src={src} />
				) : !src && loading ? (
					<Skeleton className="w-full h-full" />
				) : (
					<AvatarFallback>{fallback ? initials : <i className="fas fa-user fa-xl"></i>}</AvatarFallback>
				)}
			</Avatar>
		</div>
	);
};
