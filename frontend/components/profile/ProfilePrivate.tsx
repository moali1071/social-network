interface ProfilePrivateProps {}

export const ProfilePrivate = (props: ProfilePrivateProps) => {
	const {} = props;

	return (
		<div className="flex flex-col gap-4 items-center justify-center h-96">
			<i className="fas fa-lock text-6xl text-gray-500 py-5"></i>
			<h1 className="text-3xl font-bold">Profile is private</h1>
			<p className="text-gray-500">Follow this user to see their posts.</p>
		</div>
	);
};
