import { getCookie } from "@/app/actions";
import axios from "axios";

export const useAxios = () => {
	const client = axios.create({
		baseURL: "http://localhost:8080",
		timeout: 600000 * 10,
	});

	client.interceptors.request.use(
		async config => {
			const cookie = await getCookie("sessionId");
			const sessionId = cookie?.value;
			if (sessionId) {
				config.headers["Authorization"] = `${sessionId}`;
			}
			return config;
		},
		error => {
			throw error;
		},
	);

	return client;
};
