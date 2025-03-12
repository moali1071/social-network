"use client";

import { Spinner } from "@/components/common";
import { use } from "react";
import { useFetchUserByNickname } from "@/api/endpoints/users";

export default function Profile({ params }: { params: Promise<{ nickname: string }> }) {
	const { nickname } = use(params);

	const { data, isLoading } = useFetchUserByNickname({ nickname });

	if (isLoading) return <Spinner />;

	if (!data) return <div>User not found</div>;

	return (
		<div>
			<h1>{data.user.nickname}</h1>
			<p>{data.user ? data.user.bio : "User has no bio"}</p>
		</div>
	);
}
