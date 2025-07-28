import { AxiosError } from "axios";
import { UseInfiniteQueryOptions, UseMutationOptions, UseQueryOptions } from "@tanstack/react-query";

type APIError = {
	error: string;
};

export type MutationOptions<Response, Args = void> = UseMutationOptions<Response, AxiosError<APIError>, Args, any>;

export type QueryOptions<Response> = Omit<
	UseQueryOptions<Response, AxiosError<APIError>, Response, any>,
	"queryFn" | "queryKey"
>;

export type InfiniteQueryOptions<Response> = Omit<
	UseInfiniteQueryOptions<Response, AxiosError<APIError>, Response, Response, any>,
	"queryFn" | "queryKey" | "getNextPageParam" | "getPreviousPageParam" | "initialPageParam"
>;

export * from "./user";
export * from "./post";
export * from "./comment";
export * from "./reaction";
export * from "./group";
export * from "./group-request";
export * from "./group-event";
export * from "./chat";
export * from "./notification";
export * from "./follow";
