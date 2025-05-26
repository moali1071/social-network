import { Button, ButtonProps } from "../ui/button";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useLogout } from "@/api/endpoints/auth";

interface LogoutButtonProps extends ButtonProps {
	buttonContent?: React.ReactNode;
}

export const LogoutButton = (props: LogoutButtonProps) => {
	const { buttonContent = "Logout" } = props;

	const { logout, sessionId } = useAuth();

	const { mutate, isPending } = useLogout({
		onSuccess: () => {
			toast.success("Logged out successfully");
			logout();
		},
		onError: () => {
			toast.error("Failed to logout");
		},
	});

	return (
		<Button loading={isPending} onClick={() => mutate({ sessionId })}>
			{buttonContent}
		</Button>
	);
};
