"use client";

import { AuthProvider } from "@/contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { TabProvider } from "./TabProvider";
import { ThemeProvider } from "./ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WebSocketProvider } from "@/contexts/WebSocketContext";

export const Providers = ({ children }: { children: React.ReactNode }) => {
	const queryClient = new QueryClient();
	queryClient.setDefaultOptions({
		queries: {
			refetchOnWindowFocus: false,
			retry: false,
		},
	});

	return (
		<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
			<QueryClientProvider client={queryClient}>
				<AuthProvider>
					<WebSocketProvider>
						<TooltipProvider>
							<TabProvider>{children}</TabProvider>
							<Toaster />
						</TooltipProvider>
					</WebSocketProvider>
				</AuthProvider>

				{/* <ReactQueryDevtools buttonPosition="top-left" initialIsOpen={false} /> */}
			</QueryClientProvider>
		</ThemeProvider>
	);
};
