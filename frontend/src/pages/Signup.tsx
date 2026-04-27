import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConnexionOption } from "../core/types";
import { encrypt_credentials } from "../tools/encryption";
import { saveSession } from "../tools/session";

const Signup = ({ connexion, setConnexion }: ConnexionOption) => {
	const [errorContent, setErrorContent] = useState('');
	const clear = (element: HTMLInputElement) => !!element ? element.value = '' : null;
	const navigate = useNavigate();
	
	const connect_callback = async() => {
		setErrorContent('');

		const usernameInput = document.getElementById("username") as HTMLInputElement;
		const passwordInput = document.getElementById("password") as HTMLInputElement;

		const username = usernameInput?.value;
		const password = passwordInput?.value;

		if (!username || !password) {
			alert("Username or password missing");
			clear(usernameInput);
			clear(passwordInput);
			return;
		}

		const res = await fetch(`${connexion.api_url_base}/account/create`, {
			method: "POST",
			headers: {
				'Content-type': 'application/json',
			},
			body: JSON.stringify(encrypt_credentials({
				username, password
			}))
		}).catch(() => {});
		if (!res) {
			console.log(res);
			alert("Something went wrong");
			clear(usernameInput);
			clear(passwordInput);

			return;
		}
		const data = await res.json().catch(console.log);
		if (!data) {
			alert("Something went wrong");
			clear(passwordInput);
			clear(usernameInput);
			return;
		}

		if (data.code === 201) {
			clear(passwordInput);
			setErrorContent("Username already in use");
			return;
		} else if (data.code === 200) {
			connexion.username = username;
			connexion.user_id = data.user_id;
			connexion.expires_at = new Date(data.expires_at);
			setConnexion(connexion);
			saveSession(connexion);

			alert("Creation successful, you will be redirected to the login screen");
			navigate("/login");
		} else {
			clear(usernameInput);
			clear(passwordInput);
			console.log(data);
			setErrorContent("An unexpected response has been received");
		}
	}

	return (
		<div className="loginpage">
			<h1>Signup</h1>
			<hr />
			{
				errorContent == '' ? (null) : (
					<div className="loginerror errormsg clickable" onClick={() => setErrorContent('')}>{errorContent}</div>
				)
			}
			<div className="loginform">
				<input type="text" className="username" id="username" placeholder="username"></input>
				<input type="password" className="password" id="password" placeholder="password"></input>
				<button type="button" className="submitbutton clickable" id="submitbutton" onClick={connect_callback}>Valider</button>
				<div className="redirect clickable" onClick={() => navigate("/login")}>Already have an account ? Log in</div>
			</div>
		</div>
	);
}

export default Signup;
