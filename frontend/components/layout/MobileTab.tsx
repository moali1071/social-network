import { MenuIcon, menuItems } from "./AppSidebar";
import { usePathname } from "next/navigation";

interface TabsProps {}

export const MobileTab = (props: TabsProps) => {
	const {} = props;

	const pathname = usePathname();

	return (
		<div className="bottom-0 fixed py-5 flex justify-around bg-white w-full shadow-lg z-50 border-t-2 border-gray-200 dark:bg-gray-800 dark:text-white dark:border-gray-700">
			{menuItems.map(item => (
				<MenuIcon key={item.title} active={pathname === item.url} name={item.title} />
			))}
		</div>
	);
};
