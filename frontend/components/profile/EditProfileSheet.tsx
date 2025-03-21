import { AvatarUpload, DatePicker } from "../common";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { IUser } from "@/api/types";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { SubmitHandler, useForm } from "react-hook-form";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { UserUpdateBody, useUserUpdate } from "@/api/endpoints/users";
import { useState } from "react";
import { X } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";

interface EditProfileSheetProps {
	user: IUser;
}

const formSchema = z.object({
	firstName: z.string().min(1, {
		message: "First name is required.",
	}),
	lastName: z.string().min(1, {
		message: "Last name is required.",
	}),
	gender: z.string().min(1, {
		message: "Gender is required.",
	}),
	nickname: z.string().optional(),
	email: z.string().email({
		message: "Email is invalid.",
	}),
	dateOfBirth: z.string().min(1, {
		message: "Date of birth is required.",
	}),
	password: z.string().optional(),
	isPublic: z.string().min(1, {
		message: "Privacy is required.",
	}),
	profilePicture: z.string().optional(),
	bio: z.string().optional(),
});

export const EditProfileSheet = (props: EditProfileSheetProps) => {
	const { user } = props;

	const [open, setOpen] = useState(false);

	const queryClient = useQueryClient();

	const form = useForm<UserUpdateBody>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			firstName: user.firstName,
			lastName: user.lastName,
			gender: user.gender,
			nickname: user.nickname,
			email: user.email,
			dateOfBirth: user.dateOfBirth,
			password: "",
			isPublic: user.isPublic,
			profilePicture: user.profilePicture,
			bio: user.bio,
		},
	});

	const { mutate, isPending } = useUserUpdate(
		{ id: user.id },
		{
			onSuccess: () => {
				toast.success("Profile updated successfully.");
				queryClient.invalidateQueries({ queryKey: ["user", "nickname"] });
				queryClient.invalidateQueries({ queryKey: ["user", "basic-info"] });
				setOpen(false);
			},
			onError: () => {
				toast.error("An error occurred while updating your profile.");
			},
		},
	);

	const onSubmit: SubmitHandler<UserUpdateBody> = async data => {
		mutate(data);
	};

	const fallBackFirstName = form.getValues("firstName")[0]?.toUpperCase() ?? "";
	const fallBackLastName = form.getValues("lastName")[0]?.toUpperCase() ?? "";

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<Button variant="outline">Edit Profile</Button>
			</SheetTrigger>
			<SheetContent className="border-l-0 overflow-y-auto dark:border-l dark:border-gray-700" defaultCloseBtn={false}>
				<Button
					className="absolute right-4 top-4"
					size="icon"
					variant="ghost"
					onClick={() => {
						form.reset();
						setOpen(false);
					}}
				>
					<X className="h-4 w-4" />
					<span className="sr-only">Close</span>
				</Button>
				<SheetHeader>
					<SheetTitle>Edit profile</SheetTitle>
					<SheetDescription>Make changes to your profile here. Click save when you're done.</SheetDescription>
				</SheetHeader>
				<Form {...form}>
					<form className="space-y-8 py-5" onSubmit={form.handleSubmit(onSubmit)}>
						<FormField
							control={form.control}
							name="profilePicture"
							render={({ field }) => (
								<AvatarUpload
									{...field}
									defaultValue={field.value}
									fallback={`${fallBackFirstName}${fallBackLastName}`}
								/>
							)}
						/>

						<FormField
							control={form.control}
							name="isPublic"
							render={({ field }) => (
								<FormItem className="flex gap-2 items-center">
									<FormLabel className="mt-2">Public Account</FormLabel>
									<FormControl>
										<Switch
											checked={field.value === "true"}
											onCheckedChange={checked => field.onChange(checked ? "true" : "false")}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
							<FormField
								control={form.control}
								name="firstName"
								render={({ field }) => (
									<FormItem>
										<FormLabel>First Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter your first name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="lastName"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Last Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter your last name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="gender"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Gender</FormLabel>
										<FormControl>
											<Select value={field.value} onValueChange={field.onChange}>
												<SelectTrigger>
													<SelectValue placeholder="Select your gender" />
												</SelectTrigger>
												<SelectContent>
													<SelectGroup>
														<SelectItem value="Male">Male</SelectItem>
														<SelectItem value="Female">Female</SelectItem>
													</SelectGroup>
												</SelectContent>
											</Select>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="dateOfBirth"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Date of Birth</FormLabel>
										<FormControl>
											<DatePicker
												defaultValue={dayjs(field.value).toDate()}
												required
												onChange={(date: Date) => field.onChange(dayjs(date).format("YYYY-MM-DD"))}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="email"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Email</FormLabel>
										<FormControl>
											<Input placeholder="Enter your email" type="email" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="password"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Password</FormLabel>
										<FormControl>
											<Input placeholder="Enter your password" type="password" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<FormField
							control={form.control}
							name="nickname"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Nickname</FormLabel>
									<FormControl>
										<Input placeholder="Enter your nickname" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="bio"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Bio</FormLabel>
									<FormControl>
										<Textarea className="resize-none" placeholder="Tell us a little bit about yourself" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<SheetFooter>
							<Button loading={isPending} type="submit">
								Save changes
							</Button>
						</SheetFooter>
					</form>
				</Form>
			</SheetContent>
		</Sheet>
	);
};
