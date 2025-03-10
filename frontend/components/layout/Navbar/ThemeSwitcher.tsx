import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";

export const ThemeSwitcher = () => {
	const { theme, setTheme } = useTheme();

	const handleSetTheme = () => {
		setTheme(theme === "light" ? "dark" : "light");
	};

	return (
		<div>
			<Button className="rounded-full" size="icon" variant="outline" onClick={handleSetTheme}>
				<i className={`fa-regular ${theme === "light" ? "fa-moon" : "fa-sun"} fa-xl text-black dark:text-white`}></i>
			</Button>
		</div>
	);
};
