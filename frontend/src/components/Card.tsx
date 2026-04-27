import { useState } from "react";
import { ConnexionOption, VaultTranslatedType } from "../core/types";
import { useNavigate } from "react-router-dom";
import Popup from "reactjs-popup";
import { encrypt } from "../tools/encryption";

const Card = ({ card, options, increaser }: { card: VaultTranslatedType, options: ConnexionOption, increaser: () => void }) => {
	const navigate = useNavigate();
	const [show, setShowed] = useState(false);
	const [isFirst, setIsFirst] = useState(true);
	const [open, setOpen] = useState(false);
	const [nameInput, setNameInput] = useState('');
	const [passwordInput, setPasswordInput] = useState('');
	const delete_callback = async() => {
		const response = confirm(`Are you sure you want to delete ${card.name} ?`);

		if (!response) return;
		if (!options.connexion.connected(options.connexion)) {
			alert("You are logged out");
			navigate("/login");
			return;
		}

		let signal = true;
		const res = await fetch(`${options.connexion.api_url_base}/vault/delete`, {
			method: "POST",
			headers: {
				'Content-type': 'application/json'
			},
			body: JSON.stringify({
				vault_id: card.id
			})
		}).catch((err) => {
			console.log(err);
			if (err.code === 500) {
				signal = false;
				return alert("Internal server error");
			}
			if (err.code === 401 || err.code === 403) {
				signal = false;
				return alert("You cannot do that");
			}
		});
		if (!res) {
			if (!signal) alert("Something went wrong");
			return;
		}

		alert("The vault entry has been deleted");
		increaser();
	}
	const submit_callback = async() => {
		if (!nameInput && !passwordInput) return alert("Please specify at least one of the fields");

		if (!options.connexion.connected(options.connexion)) {
			alert("You are not logged in");
			setNameInput('');
			setPasswordInput('');
			setOpen(false);
			navigate("/login");
			return;
		}
		if (!options.connexion.vault_phrase) {
			alert("The vault phrase is not set");
			setNameInput('');
			setPasswordInput('');
			setOpen(false);
			navigate("/user");
			return;
		}
		if (!options.connexion.enigma) {
			alert("The encryption system is not ready. Try re-entering your vault phrase");
			setNameInput('');
			setPasswordInput('');
			setOpen(false);
			navigate("/user");
			return;
		}

		let signal = true;
		const data = { vault_id: card.id } as { vault_id: number; name?: string; password?: string };

		if (nameInput.length > 0) data.name = encrypt({
			input: nameInput,
			machine: options.connexion.enigma,
			vault_phrase: options.connexion.vault_phrase
		});
		if (passwordInput.length > 0) data.password = encrypt({
			input: passwordInput,
			machine: options.connexion.enigma,
			vault_phrase: options.connexion.vault_phrase
		});

		const res = await fetch(`${options.connexion.api_url_base}/vault/edit`, {
			method: 'POST',
			headers: {
				'Content-type': 'application/json'
			},
			body: JSON.stringify(data)
		}).catch((error) => {
			if (error.code === 401 || error.code === 403) {
				signal = false;
				alert("You cannot do that");
			}
			if (error.code === 500) {
				signal = false;
				alert("Internal server error");
			}
		});
		if (!res) {
			if (signal) alert("Something went wrong");
			return;
		}
		const json = await res.json().catch(console.log);
		if (!json) return alert("Something went wrong");

		setNameInput('');
		setPasswordInput('');
		if (!json.result) {
			alert("Something went wrong, maybe the card has been deleted in between");
			setOpen(false);
		} else {
			alert("Success");
			setOpen(false);
			increaser();
		}
	}

	return (<div className="vaultcard">
		{open && (
			<div className="blackout"></div>
		)}
		<Popup open={open} onClose={() => setOpen(false)} modal>
			<div role="dialog" className="addpopup genericform">
				<h3>Edit name</h3>
				<input
					type="text"
					value={nameInput}
					onChange={(e) => setNameInput(e.target.value)}
					placeholder="name of the entry (leave blank to leave as is)"
					autoFocus
				></input>
				<h3>Edit password</h3>
				<input
					type="password"
					value={passwordInput}
					onChange={(e) => setPasswordInput(e.target.value)}
					placeholder="password for the entry (leave blank to leave as is)"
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

		<div className="name">{card.name}</div>
		<img src="edit.png" className="edit clickable" onClick={() => setOpen(true)} />
		<img src="bin.png" className="delete clickable" onClick={delete_callback}/>
		<div
		className="password"
		onClick={() => setShowed(!show)}
		onContextMenu={(e) => {
			e.preventDefault()
			show && navigator.clipboard.writeText(card.password)
		}}>{card.password}</div>
		<div
		className={`hider ${isFirst ? '' :show ? 'disabled' : 'enabled'}`}
		onClick={() => {
			setShowed(!show)
			setIsFirst(false);
		}}
		onContextMenu={(e) => {
			e.preventDefault()
			show && navigator.clipboard.writeText(card.password)
		}}
		title={show ? 'Right click to copy':''}></div>
	</div>);
}

export default Card;
