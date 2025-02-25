"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { deleteCookie, getCookie, setCookie } from "@/app/actions";
import { redirect, usePathname } from "next/navigation";

// interface User {
// 	id: number;
// }

interface Auth {
	sessionId: string;
}

interface AuthContextType {
	sessionId: string;
	login: (sessionId: string) => void;
	logout: () => void;
	// user?: User;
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

	const pathname = usePathname();

	useEffect(() => {
		(async () => {
			const cookie = await getCookie("sessionId");
			const sessionId = cookie?.value;
			if (sessionId) {
				setAuth({ sessionId: cookie.value });
			}
			setIsLoading(false);
		})();
	}, []);

	useEffect(() => {
		if (!isLoading && !auth?.sessionId && !pathname.includes("login")) {
			redirect("/auth/login");
		}
	}, [pathname, isLoading, auth?.sessionId]);

	const login = (sessionId: string) => {
		(async () => {
			setCookie("sessionId", sessionId);
			setAuth({ sessionId });
		})();
	};

	const logout = () => {
		(async () => {
			deleteCookie("sessionId");
			setAuth(undefined);
		})();
	};

	return (
		<AuthContext.Provider
			value={{
				sessionId: auth?.sessionId || "",
				// user: auth?.user,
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
