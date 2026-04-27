import { useNavigate } from "react-router-dom";
import Bar from "../components/Bar";
import { ConnexionOption } from "../core/types";
import { generateEnigma } from "../structures/generate";

const User = ({ connexion, setConnexion }: ConnexionOption) => {
	const navigate = useNavigate();

	if (!connexion.connected(connexion)) {
		return (<div className="userpage">
				<Bar connexion={connexion} setConnexion={setConnexion} />
				<div className="errormsg clickable" onClick={() => navigate('/')}>Déconnecté</div>
		</div>);
	}
	const clear = (element: HTMLInputElement) => !!element ? element.value = '' : null;
	const changes = () => {
		alert("NOT IMPLEMENTED");

		const username = document.getElementById("username") as HTMLInputElement;
		const password = document.getElementById("password") as HTMLInputElement;
		const passwordConfirm = document.getElementById("passwordconfirm") as HTMLInputElement;

		const reset = () => {
			username.value = connexion.username as string;
			[password, passwordConfirm].forEach(clear);
		}
		setConnexion(connexion);

		reset();
	}
	const vaultPhraseUpdate = () => {
		const newPhrase = prompt("New vault phrase :");

		if (!newPhrase) return alert("No phrase specified");
		if (!connexion.connected(connexion)) return alert("You are not connected anymore");
		if (newPhrase.length < 7) return alert("The vault phrase must be at least 7 characters");
		connexion.vault_phrase = newPhrase;
		connexion.enigma = generateEnigma(newPhrase);
		setConnexion(connexion);

		alert("Vault phrase updated");
	}

	return (<div className="userpage">
			<Bar connexion={connexion} setConnexion={setConnexion} />
			<div className="inputs genericform">
				<input name="username" type="text" id="username" value={connexion.username as string} readOnly={true}></input>
				<input type="password" id="password" placeholder="new password" readOnly={true}></input>
				<input type="password" id="passwordconfirm" placeholder="confirm new password" readOnly={true}></input>

				<div className="buttons">
					<button className="clickable" id="save" onClick={changes}>Apply changes</button>
					<button className="clickable" id="vaultphrase" onClick={vaultPhraseUpdate}>Update vault phrase</button>
				</div>
			</div>
	</div>);
}

export default User;
