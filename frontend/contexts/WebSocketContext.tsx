"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";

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
	const { sessionId, isLoggedIn } = useAuth();

	const webSocketURL = `ws://localhost:8080/ws?sessionId=${sessionId}`;

	const [webSocket, setWebSocket] = useState<WebSocket>();
	const [connected, setConnected] = useState(false);

	const isLoggedInRef = useRef(isLoggedIn);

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
				setConnected(true);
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
			setConnected(true);
		};

		webSocket.onclose = event => {
			console.log("WebSocket closed", event);
			setConnected(false);
			reconnect();
		};

		webSocket.onerror = error => {
			console.error("WebSocket error", error);
			setConnected(false);
			reconnect();
		};

		return () => {
			webSocket?.close();
			setWebSocket(undefined);
		};
	}, [webSocket]);

	function onWSMessage(callback: (data: WebSocketData) => void) {
		webSocket?.addEventListener("message", event => {
			const data = JSON.parse(event.data);
			callback(data);
		});
	}

	function sendWSMessage(data: WebSocketData) {
		if (webSocket && connected) {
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
