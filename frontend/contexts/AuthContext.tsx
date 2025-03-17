"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { deleteCookie, getCookie, setCookie } from "@/app/actions";
import { redirect, usePathname } from "next/navigation";
import { useFetchAuthStatus } from "@/api/endpoints/auth";
import { useFetchUserBySession } from "@/api/endpoints/users";

interface User {
	id: number;
}

interface Auth {
	sessionId: string;
	user?: Pick<User, "id">;
}

interface AuthContextType {
	sessionId: string;
	login: (sessionId: string) => void;
	logout: () => void;
	user?: User;
	isLoggedIn: boolean;
	isLoading: boolean;
}

const AuthContext = createContext({} as AuthContextType);

export function useAuth() {
	return useContext(AuthContext);
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [auth, setAuth] = useState<Auth>();
	const [isLoading, setIsLoading] = useState(true);

	const { data } = useFetchUserBySession({ enabled: !!auth?.sessionId });
	const { data: authStatus, isLoading: isLoadingAuthStatus } = useFetchAuthStatus({
		enabled: !!auth?.sessionId,
		refetchInterval: 60000,
	});

	const isAuthenticated = authStatus?.isAuthenticated;

	useEffect(() => {
		if (isLoadingAuthStatus) return;

		if (isAuthenticated === false) logout();
	}, [isAuthenticated, isLoadingAuthStatus]);

	useEffect(() => {
		if (!data || !auth?.sessionId) return;

		setAuth({ sessionId: auth.sessionId, user: data?.user });
	}, [data]);

	const pathname = usePathname();

	useEffect(() => {
		(async () => {
			const cookie = await getCookie("sessionId");
			const sessionId = cookie?.value;
			if (sessionId) {
				setAuth({ sessionId: cookie.value, user: data?.user });
			}
			setIsLoading(false);
		})();
	}, []);

	useEffect(() => {
		if (!isLoading && !auth?.sessionId && !pathname.includes("login") && !pathname.includes("register")) {
			redirect("/auth/login");
		}
	}, [pathname, isLoading, auth?.sessionId]);

	const login = (sessionId: string) => {
		(async () => {
			await setCookie("sessionId", sessionId);
			setAuth({ sessionId, user: data?.user });
		})();
	};

	const logout = () => {
		(async () => {
			await deleteCookie("sessionId");
			setAuth(undefined);
		})();
	};

	return (
		<AuthContext.Provider
			value={{
				sessionId: auth?.sessionId || "",
				user: auth?.user,
				isLoggedIn: !!auth?.sessionId,
				isLoading,
				login,
				logout,
			}}
		>
			{isLoading ? null : children}
		</AuthContext.Provider>
	);
};
