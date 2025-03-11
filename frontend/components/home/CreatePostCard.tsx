import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";
import { UserAvatar } from "../common";

interface CreatePostCardProps {}

export const CreatePostCard = (props: CreatePostCardProps) => {
	const {} = props;

	const { user } = useAuth();

	const { data, isLoading } = useFetchUserBasicInfo({ id: user?.id || 0 }, { enabled: !!user?.id });

	return (
		<Card className="grid grid-cols-[0.1fr,1fr] gap-2 p-4">
			<div>
				<UserAvatar
					className="mx-0 my-0 size-11"
					fallback={data?.user.name}
					loading={isLoading}
					src={data?.user.profilePicture}
				/>
			</div>

			<div className="flex flex-col gap-2 w-full">
				<Input
					className="w-full h-12 text-lg bg-gray-200 rounded-lg placeholder:text-lg dark:bg-gray-600"
					placeholder="What's on your mind?"
				/>

				<div className="mt-4 flex justify-between items-center">
					<div className="flex gap-4">
						<i className="fas fa-image text-xl text-blue-500 cursor-pointer hover:text-blue-600 transition-colors"></i>
						<i className="far fa-smile text-xl text-blue-500 cursor-pointer hover:text-blue-600 transition-colors"></i>
					</div>

					<Button className="rounded-full">Post</Button>
				</div>
			</div>
		</Card>
	);
};
