import { useState } from "react";
import { ConnexionOption, VaultTranslatedType } from "../core/types";
import { useNavigate } from "react-router-dom";

const Card = ({ card, options, increaser }: { card: VaultTranslatedType, options: ConnexionOption, increaser: () => void }) => {
	const navigate = useNavigate();
	const [show, setShowed] = useState(false);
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
			if (err.code === 401 || err.code === 405) {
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

	return (<div className="vaultcard">
		<div className="name">{card.name}</div>
		<img src="bin.png" className="delete clickable" onClick={delete_callback}/>
		<div
		className="password"
		onClick={() => setShowed(!show)}
		onContextMenu={(e) => {
			e.preventDefault()
			show && navigator.clipboard.writeText(card.password)
		}}>{card.password}</div>
		<div
		className={`hider ${show ? 'disabled' : 'enabled'}`}
		onClick={() => setShowed(!show)}
		onContextMenu={(e) => {
			e.preventDefault()
			show && navigator.clipboard.writeText(card.password)
		}}
		title={show ? 'Right click to copy':''}></div>
	</div>);
}

export default Card;
