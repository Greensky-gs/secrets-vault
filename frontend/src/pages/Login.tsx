import { ConnexionOption } from "../core/types";

const LoginPage = ({ connexion, setConnexion }: ConnexionOption) => {
	const connect_callback = () => {}

	return (
		<div className="loginpage">
			<h1>Connection</h1>
			<hr />
			<div className="loginform">
				<input type="text" className="username" id="username" placeholder="username"></input>
				<input type="password" className="password" id="password" placeholder="password"></input>
				<button type="button" className="submitbutton clickable" id="submitbutton" onClick={connect_callback}>Valider</button>
			</div>
		</div>
	);
}

export default LoginPage;
