"use client";

// import { AuthProvider } from "@/contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "./ThemeProvider";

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
				{/* <AuthProvider> */}
				<main>{children}</main>
				{/* </AuthProvider> */}
			</QueryClientProvider>
		</ThemeProvider>
	);
};
