import { AppSidebar, MobileTab } from "@/components/layout";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";

export const TabProvider = ({ children }: { children: React.ReactNode }) => {
	const isMobile = useIsMobile();

	return !isMobile ? (
		<SidebarProvider>
			<AppSidebar />
			<SidebarTrigger />
			{children}
		</SidebarProvider>
	) : (
		<>
			{children}
			<MobileTab />
		</>
	);
};
