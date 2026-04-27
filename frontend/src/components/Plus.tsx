import { useState } from "react";
import { ConnexionOption } from "../core/types";
import Popup from 'reactjs-popup';
import { useNavigate } from "react-router-dom";
import { encrypt } from "../tools/encryption";

const Plus = ({ option: { connexion }, increaser }: { option: ConnexionOption, increaser: () => void }) => {
	const navigate = useNavigate();
	const [open, setOpen] = useState(false);
	const [nameInput, setNameInput] = useState("");
	const [passwordInput, setPasswordInput] = useState("");

	const submit_callback = async () => {
		if (!connexion.connected(connexion)) {
			alert("You are not connected");
			navigate("/login");
			return;
		}
		if (!connexion.vault_phrase) {
			alert("The vault phrase is not set");
			navigate("/user");
			return;
		}
		if (!connexion.enigma) {
			alert("The encryption service is not ready, try reentering your vault phrase");
			navigate("/user");
			return;
		}

		if (!nameInput || !passwordInput) return alert("Missing the entries");

		const name = encrypt({
			input: nameInput,
			machine: connexion.enigma,
			vault_phrase: connexion.vault_phrase
		})
		const password = encrypt({
			input: passwordInput,
			machine: connexion.enigma,
			vault_phrase: connexion.vault_phrase
		})

		let signal = true;
		const res = await fetch(`${connexion.api_url_base}/vault/add`, {
			method: "POST",
			headers: {
				"Content-type": "application/json"
			},
			body: JSON.stringify({ name, password })
		}).catch((err) => {
			if (err.code === 401) {
				signal = false;
				return alert("You can not do this");
			}
			if (err.code === 500) {
				signal = false;
				return alert("Internal server error");
			}
			console.log(err);
		});
		if (!res) {
			if (signal) alert("Something went wrong");
			return;
		}
		const json = await res.json();
		if (!json) return alert("Something went wrong");

		if (json.code === 201) return alert("This name is already used");

		alert("Success!");
		setNameInput("");
		setPasswordInput("");
		setOpen(false);
		increaser();
	}

	return (<div className="icon clickable">
		{open && (
			<div className="blackout"></div>
		)}
		<Popup open={open} onClose={() => setOpen(false)} modal>
			<div role="dialog" className="addpopup genericform">
				<h3>Entry name</h3>
				<input
					type="text"
					value={nameInput}
					onChange={(e) => setNameInput(e.target.value)}
					placeholder="name of the entry"
					autoFocus
				></input>
				<h3>Entry password</h3>
				<input
					type="password"
					value={passwordInput}
					onChange={(e) => setPasswordInput(e.target.value)}
					placeholder="password for the entry"
					autoFocus
				></input>
				<div className="buttons">
					<button className="clickable" onClick={submit_callback}>Submit</button>
					<button className="clickable" onClick={() => {
						setNameInput('');
						setPasswordInput('');
						setOpen(false);
					}}>Cancel</button>
				</div>
			</div>
		</Popup>
		<img className="clickable add icon" src="plus.png" onClick={() => setOpen(true)}></img>
	</div>);
}

export default Plus;
