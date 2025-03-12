import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

import { Button } from "../ui/button";
import { formatDistanceToNow } from "date-fns";
import { UserAvatar } from "../common";
import { useState } from "react";

// Output: "3 hours ago"

export const Post = () => {
	const timestamp: string = "2025-03-12T10:50:55Z";

	const [isLiked, setLike] = useState(false);
	const [animate, setAnimate] = useState(false);
	const [count, setCount] = useState({
		likes: 420,
		comments: 69,
	});

	const handleLike = () => {
		setAnimate(true);
		setTimeout(() => setAnimate(false), 300); // Reset animation after 300ms
		setCount(prev => ({ ...prev, likes: isLiked ? prev.likes - 1 : prev.likes + 1 }));
		setLike(!isLiked);
	};

	return (
		<Card>
			<CardHeader>
				<div className="flex flex-row justify-between gap-4 flex-wrap">
					<div className="flex flex-row items-center gap-2">
						<UserAvatar className="m-0 size-11" />
						<div className="flex flex-col ml-1">
							<CardTitle className="text-sm">Full Name</CardTitle>
							<CardDescription className="text-xs">username</CardDescription>
						</div>
					</div>

					<CardDescription className="text-xs">
						<span>{formatDistanceToNow(new Date(timestamp), { addSuffix: true })} </span>
					</CardDescription>
				</div>
			</CardHeader>
			<CardContent className="ml-0 md:ml-[3.2rem]">
				<p>
					Lorem, ipsum dolor sit amet consectetur adipisicing elit. Voluptatum inventore deserunt, accusamus maiores,
					eius fugit ut a consectetur, amet id beatae fuga cum odit neque. Dolores voluptatem iste sint ullam!
				</p>
				{/* <div className="mt-4">
					<img
						className="max-h-[500px] max-w-[500px]"
						src="https://images.rawpixel.com/image_800/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHUyMzMxNjM2LWltYWdlLWt3dnk3dzV3LmpwZw.jpg"
					/>
				</div> */}
			</CardContent>
			<CardFooter className="gap-4 ml-0 md:ml-[3.2rem]">
				<Button className="w-[6rem]" onClick={handleLike}>
					<i
						className={`${isLiked ? "fa-solid text-red-500" : "fa-regular"} fa-lg fa-heart 
							${animate ? "animate-pop" : ""}`}
					></i>
					{count.likes}
				</Button>
				<Button className="w-[6rem] items-center">
					<i className="fa-regular fa-lg fa-comment"></i>
					{count.comments}
				</Button>
			</CardFooter>
		</Card>
	);
};

// todo: handle overflow
