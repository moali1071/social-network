interface TabsProps {}

export const MobileTab = (props: TabsProps) => {
	const {} = props;

	return (
		<div className="bottom-0 fixed py-5 flex justify-around bg-white w-full shadow-lg z-50 border-t-2 border-gray-200 dark:bg-gray-800 dark:text-white dark:border-gray-700">
			<i className="fas fa-home text-2xl"></i>
			<i className="fas fa-search text-2xl"></i>
			<i className="fas fa-plus text-2xl"></i>
			<i className="fas fa-heart text-2xl"></i>
			<i className="fas fa-user text-2xl"></i>
		</div>
	);
};
