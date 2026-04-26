import { useNavigate } from "react-router-dom";
import { ConnexionOption, VaultTranslatedType, VaultType } from "../core/types";
import { useEffect, useState } from "react";
import Plus from "./Plus";
import Card from './Card';
import { EnigmaMachine } from "../structures/Enigma";

const Vault = ({ connexion, setConnexion }: ConnexionOption) => {
	const navigate = useNavigate();

	if (!connexion.connected(connexion)) {
		return (<div className="mainpage">
			<div className="errormsg clickable" onClick={() => navigate('/login')}>Logged out</div>
		</div>);
	}
	if (!connexion.vault_phrase) {
		return (<div className="mainpage">
			<div className="errormsg clickable" onClick={() => navigate('/user')}>No vault phrase set</div>
		</div>);
	}
	if (!connexion.enigma) {
		return (<div className="mainpage">
			<div className="errormsg clickable" onClick={() => navigate('/user')}>Encryption service failed to start.<br />Try re-entering your vault phrase</div>
		</div>);
	}
	const enigma = connexion.enigma as EnigmaMachine;

	const [vault, setVault] = useState([] as VaultTranslatedType[]);

	useEffect(() => {
		(async() => {
			const vaultData = await fetch(`${connexion.api_url_base}/vault/get`).catch(console.log);

			if (!vaultData) {
				alert("Something went wrong");
				return;
			}
			console.log(vaultData);
			const json = await vaultData.json();
			if (!json) return alert("Something went wrong");

			console.log(json);
			const vaultResponse = json.data as VaultType[];

			const response = vaultResponse.map(x => {
				console.log(`Digesting ${x.entry_name}...`);
				const name = enigma.digest(x.entry_name);
				enigma.reset();
				console.log(`Digesting ${x.entry_password}...`);
				const password = enigma.digest(x.entry_password);
				enigma.reset();

				return {
					name, password,
					id: x.id
				}
			}) as VaultTranslatedType[];
			setVault(response);
		})()
	}, [])

	return (<div className="vault">
		<div className="vaultcontainer">
			{vault.map((element) => (<Card name={element.name} password={element.password} id={element.id}></Card>))}
		</div>
		<Plus connexion={connexion} setConnexion={setConnexion} />
	</div>);
};

export default Vault;
