import { Button, ButtonProps } from "../ui/button";
import { useRouter } from "next/navigation";

interface BackButtonProps extends ButtonProps {
	buttonText?: string;
}

export const BackButton = (props: BackButtonProps) => {
	const { buttonText, ...rest } = props;

	const router = useRouter();

	const handleBack = () => {
		if (document.referrer) {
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
