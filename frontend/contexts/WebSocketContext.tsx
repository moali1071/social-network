"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { useQueryClient } from "@tanstack/react-query";

export interface WebSocketData {
	type: string;
	data: any;
}

type WebSocketContextType = {
	webSocket?: WebSocket;
	onWSMessage: (callback: (data: WebSocketData) => void) => void;
	sendWSMessage: (data: WebSocketData) => void;
	onWSClose: (callback: () => void) => void;
};

type WebSocketProviderProps = {
	children: React.ReactNode;
};

const WebSocketContext = createContext({} as WebSocketContextType);

export function useWebSocketContext() {
	return useContext(WebSocketContext);
}

export const WebSocketProvider = ({ children }: WebSocketProviderProps) => {
	const { sessionId, isLoggedIn, user } = useAuth();

	const webSocketURL = `ws://localhost:8080/ws?sessionId=${sessionId}`;

	const [webSocket, setWebSocket] = useState<WebSocket>();

	const isLoggedInRef = useRef(isLoggedIn);

	const queryClient = useQueryClient();

	useEffect(() => {
		isLoggedInRef.current = isLoggedIn;
	}, [isLoggedIn]);

	const reconnect = () => {
		if (!isLoggedInRef.current) return;

		setTimeout(() => {
			if (!isLoggedInRef.current) return;
			try {
				console.log("Reconnecting to WebSocket...");
				setWebSocket(new WebSocket(webSocketURL));
			} catch (error) {
				console.error("Error reconnecting to WebSocket:", error);
			}
		}, 1000);
	};

	useEffect(() => {
		if (!isLoggedIn) {
			if (webSocket) {
				webSocket.close();
				setWebSocket(undefined);
			}
			return;
		}

		if (!webSocket) setWebSocket(new WebSocket(webSocketURL));
	}, [webSocket, isLoggedIn]);

	useEffect(() => {
		if (!webSocket) return;

		webSocket.onopen = () => {
			console.log("WebSocket connected");
			if (!user?.id) return;
			sendWSMessage({ type: "USER_STATUS", data: { userId: user?.id, online: true } });
		};

		webSocket.onclose = event => {
			console.log("WebSocket closed", event);
			reconnect();
		};

		webSocket.onerror = error => {
			console.error("WebSocket error", error);
			reconnect();
		};

		webSocket.onmessage = event => {
			const data = JSON.parse(event.data);
			console.log("WebSocket message", data);
			switch (data.type) {
				case "CHAT_MESSAGE":
					queryClient.refetchQueries({
						queryKey: ["chats", "user-messages", data.data.receiverId, data.data.senderId],
					});
					queryClient.refetchQueries({ queryKey: ["chats", data.data.receiverId] });
					break;
				case "CHAT_MESSAGE_READ":
					queryClient.refetchQueries({ queryKey: ["chats", data.data.receiverId] }); //TODO: update cache instead
					break;
				case "GROUP_CHAT":
					queryClient.refetchQueries({ queryKey: ["chats", "group-messages"] });
					queryClient.refetchQueries({ queryKey: ["notifications", "group-update"] });
					break;
				case "NEW_NOTIFICATION":
				case "NOTIFICATION_UPDATE":
					queryClient.invalidateQueries({ queryKey: ["notifications", user?.id] });
					break;
				case "NEW_REQUEST":
				case "REQUEST_UPDATE":
					queryClient.invalidateQueries({ queryKey: ["notifications", "requests", user?.id] });
					break;
				case "NOTIFICATION_REQUEST_UPDATE":
					queryClient.invalidateQueries({ queryKey: ["notifications", user?.id] });
					queryClient.invalidateQueries({ queryKey: ["notifications", "requests", user?.id] });
					break;
			}
		};

		return () => {
			webSocket?.close();
		};
	}, [webSocket, user?.id]);

	function onWSMessage(callback: (data: WebSocketData) => void) {
		webSocket?.addEventListener("message", event => {
			const data = JSON.parse(event.data);
			callback(data);
		});
	}

	function sendWSMessage(data: WebSocketData) {
		if (webSocket && webSocket.readyState === WebSocket.OPEN) {
			webSocket.send(JSON.stringify(data));
		} else {
			console.error("WebSocket is not connected");
		}
	}

	function onWSClose(callback: () => void) {
		webSocket?.addEventListener("close", callback);
	}

	return (
		<WebSocketContext.Provider
			value={{
				webSocket,
				onWSMessage,
				sendWSMessage,
				onWSClose,
			}}
		>
			{children}
		</WebSocketContext.Provider>
	);
};
