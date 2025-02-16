import axios from "axios";

export const useClient = () => {
	const client = axios.create({
		baseURL: "http://localhost:8080",
		timeout: 600000 * 10,
	});

	return client;
};
