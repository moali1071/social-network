import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";

interface ThemeSwitcherProps {
  sidebarState: "expanded" | "collapsed";
}

export const ThemeSwitcher = (props: ThemeSwitcherProps) => {
  const { sidebarState } = props;

  const { theme, setTheme } = useTheme();

  const handleSetTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return sidebarState === "expanded" ? (
    <div className="flex items-center gap-4">
      <Button
        className="rounded-full"
        size="icon"
        variant="default"
        onClick={handleSetTheme}
      >
        <i
          className={`fa-regular ${theme === "light" ? "fa-moon" : "fa-sun"} fa-xl`}
        ></i>
      </Button>

      <span>{theme === "light" ? "Dark" : "Light"} Mode</span>
    </div>
  ) : (
    <Button
      className="w-full rounded-full"
      size="icon"
      variant="default"
      onClick={handleSetTheme}
    >
      <i
        className={`fa-regular ${theme === "light" ? "fa-moon" : "fa-sun"} fa-xl`}
      ></i>
    </Button>
  );
};
