interface Props {
	type: "accept" | "reject";
	onClick?: () => void;
}

export const RequestButton = ({ type, onClick }: Props) => {
	return (
		<button
			className={`w-12 h-8 border border-gray-500 rounded-sm ${type === "accept" ? "hover:bg-green-600" : "hover:bg-red-600"}`}
			type="button"
			onClick={onClick}
		>
			{type === "accept" ? <i className="fa-solid fa-check" /> : <i className="fa-solid fa-xmark" />}
		</button>
	);
};
