import { Button, ButtonProps } from "../ui/button";
import { useRouter } from "next/navigation";

interface BackButtonProps extends ButtonProps {
	buttonText?: string;
	route?: string;
}

export const BackButton = (props: BackButtonProps) => {
	const { buttonText, route, ...rest } = props;

	const router = useRouter();

	const handleBack = () => {
		if (route) {
			router.push(route);
		} else if (document.referrer) {
			window.history.back();
		} else {
			router.push("/");
		}
	};

	return (
		<Button size="icon" variant="ghost" onClick={() => handleBack()} {...rest}>
			<i className="fa fa-arrow-left" />
			{buttonText && <span>{buttonText}</span>}
		</Button>
	);
};
