"use client";

import { Spinner } from "@/components/common";
import { use } from "react";
import { useFetchUserBasicInfo } from "@/api/endpoints/users";

export default function Profile({ params }: { params: Promise<{ id: number }> }) {
	const { id } = use(params);

	const { data, isLoading } = useFetchUserBasicInfo({ id });

	if (isLoading) return <Spinner />;

	if (!data) return <div>User not found</div>;

	return (
		<div>
			<h1>{data.user.nickname}</h1>
			<p>{data.user ? data.user.bio : "User has no bio"}</p>
		</div>
	);
}
