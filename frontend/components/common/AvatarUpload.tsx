import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

interface AvatarUploadProps {}

export const AvatarUpload = (props: AvatarUploadProps) => {
	const {} = props;

	return (
		<Avatar className="mx-auto w-20 h-20">
			<AvatarImage />
			<AvatarFallback>CN</AvatarFallback>
		</Avatar>
	);
};
