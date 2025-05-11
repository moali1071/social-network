"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useCreateGroups } from "@/api/endpoints/groups/useCreateGroups";
import { useState } from "react"; // ✅ Import authentication

export const CreateGroupsCard = () => {
	const { user } = useAuth(); // ✅ Get logged-in user details
	const authorId = user?.id; // ✅ Set authorId

	// ✅ Initialize state for group creation
	const [groupData, setGroupData] = useState({
		title: "",
		description: "",
		authorId,
	});

	const { mutate, isPending, isError, error } = useCreateGroups();

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		// ✅ Ensure all required fields are filled
		if (!groupData.title || !groupData.description) {
			console.error("All fields must be filled.");
			return;
		}

		const fixedGroupData = {
			...groupData,
			authorId: String(authorId ?? ""), // ✅ Convert to string, fallback to empty string if undefined
		};

		mutate(fixedGroupData, {
			onSuccess: () => {
				alert("Group created successfully!");
			},
			onError: err => console.error("Error Creating Group", err),
		});
	};

	return (
		<Card className="w-full max-w-lg flex flex-col text-center">
			<CardHeader className="flex flex-col items-center">
				<CardTitle className="text-lg font-bold">Create a Group</CardTitle>
			</CardHeader>
			<CardContent className="w-full">
				<form className="space-y-4 w-full" onSubmit={handleSubmit}>
					<Input
						className="w-full"
						placeholder="Group Title"
						type="text"
						onChange={e => setGroupData({ ...groupData, title: e.target.value })}
					/>
					<Textarea
						className="w-full"
						placeholder="Group Description"
						onChange={e => setGroupData({ ...groupData, description: e.target.value })}
					/>
					<CardFooter className="flex flex-col items-center space-y-3 w-full">
						<Button className="flex flex-col items-center space-y-3 w-full" disabled={isPending} type="submit">
							{isPending ? "Creating..." : "Create Group"}
						</Button>
					</CardFooter>
					{isError && <p className="text-red-500">{error.message}</p>}
				</form>
			</CardContent>
		</Card>
	);
};
