import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Skeleton } from "../ui/skeleton";
import { toast } from "sonner";
import { useRef, useState } from "react";
import axios from "axios";

interface AvatarUploadProps {
	onChange?: (image: string) => void;
	fallback?: string;
}

export const AvatarUpload = (props: AvatarUploadProps) => {
	const { onChange, fallback } = props;

	const [image, setImage] = useState<string | null>(null);
	const [isUploading, setIsUploading] = useState(false);

	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
		if (image) setImage(null);

		const file = event.target.files?.[0];

		if (!file) return;

		setIsUploading(true);

		const formData = new FormData();
		formData.append("image", file);

		try {
			const response = await axios.post("http://localhost:8080/upload", formData);

			setIsUploading(false);
			setImage(response.data.image.url);
			onChange?.(response.data.image.url);
		} catch (error) {
			console.log(error);
			toast.error("Failed to upload image.");
		}

		setIsUploading(false);
	};

	const handleIconClick = () => {
		fileInputRef.current?.click();
	};

	return (
		<div className="relative mx-auto w-20 h-20">
			<Avatar className="w-full h-full">
				{image ? (
					<AvatarImage src={image} />
				) : !image && isUploading ? (
					<Skeleton className="w-full h-full" />
				) : (
					<AvatarFallback>{fallback ? fallback : <i className="fas fa-user fa-xl"></i>}</AvatarFallback>
				)}
			</Avatar>
			<div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 opacity-0 hover:opacity-100 transition-opacity">
				<i className="fas fa-camera cursor-pointer" onClick={handleIconClick}></i>
				<input ref={fileInputRef} accept="image/*" className="hidden" type="file" onChange={handleImageUpload} />
			</div>
		</div>
	);
};
