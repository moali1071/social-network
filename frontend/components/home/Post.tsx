import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

import { Button } from "../ui/button";
import { formatDistanceToNow } from "date-fns";
import { UserAvatar } from "../common";
import { useState } from "react";

// Output: "3 hours ago"

export const Post = () => {
	const timestamp: string = "2025-03-11T14:00:00Z";
	const [isLiked, setLike] = useState(false);
	return (
		<Card>
			<CardHeader className="flex flex-row items-center">
				<UserAvatar className="m-0 mr-4 size-11"></UserAvatar>
				<div className="flex flex-col flex-grow">
					<CardTitle className="text-sm">Full Name</CardTitle>
					<CardDescription className="text-xs">username</CardDescription>
				</div>
				<CardDescription className="text-xs text-right">
					<p>{formatDistanceToNow(new Date(timestamp), { addSuffix: true })} </p>
				</CardDescription>
			</CardHeader>
			<CardContent className="ml-[4rem]">
				<p>Content</p>
				<div className="mt-4">
					{/* <img
						className="max-h-[500px] max-w-[500px]"
						src="https://images.rawpixel.com/image_800/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHUyMzMxNjM2LWltYWdlLWt3dnk3dzV3LmpwZw.jpg"
					/> */}
				</div>
			</CardContent>
			<CardFooter className="gap-4 ml-[4rem]">
				<Button className="w-[5rem]" onClick={() => setLike(!isLiked)}>
					<i className={`${isLiked ? "fa-solid" : "fa-regular"} fa-lg fa-heart`}></i>{" "}
				</Button>
				<Button className="w-[5rem]">
					<i className="fa-regular fa-lg fa-comment"></i>
				</Button>
			</CardFooter>
		</Card>
	);
};

// todo: handle overflow
