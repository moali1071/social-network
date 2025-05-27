import { AppSidebar, MobileTab } from "@/components/layout";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePathname } from "next/navigation";

export const TabProvider = ({ children }: { children: React.ReactNode }) => {
	const isMobile = useIsMobile();

	const pathname = usePathname();

	// remove mobile tab when on the chat page

	const hideInPathnames = ["/messages"];

	return !isMobile ? (
		<SidebarProvider>
			<AppSidebar />
			<SidebarTrigger />
			{children}
		</SidebarProvider>
	) : (
		<>
			{children}
			{!hideInPathnames.includes(pathname) && <MobileTab />}
		</>
	);
};
