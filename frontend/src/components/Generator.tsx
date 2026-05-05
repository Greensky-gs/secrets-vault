const Generator = () => {
	const generate = () => {
		const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&!/?%$*!@";

		const length = 64;
		let result = "";

		let i = 0;
		while (i < length) {
			result += alphabet[Math.floor(Math.random() * alphabet.length)];
			i++;
		}

		navigator.clipboard.writeText(result);
		alert("Copied!");
	}

	return (<div>
		<img
			src="generator.png"
			className="clickable generator"
			title="Generate password"
			onClick={generate}
		></img>
	</div>);
}

export default Generator;
