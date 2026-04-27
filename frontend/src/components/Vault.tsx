import { useNavigate } from "react-router-dom";
import { ConnexionOption, VaultTranslatedType, VaultType } from "../core/types";
import { useEffect, useState } from "react";
import Plus from "./Plus";
import Card from './Card';
import { EnigmaMachine } from "../structures/Enigma";
import { decrypt } from "../tools/encryption";
import Search from "./Search";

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
	const [updates, setUpdate] = useState(0);
	const [filtered, setFiltered] = useState([] as VaultTranslatedType[]);
	const increaseUpdate = () => setUpdate(updates + 1);

	useEffect(() => {
		(async() => {
			const vaultData = await fetch(`${connexion.api_url_base}/vault/get`).catch(console.log);

			if (!vaultData) {
				alert("Something went wrong");
				return;
			}
			const json = await vaultData.json();
			if (!json) return alert("Something went wrong");

			const vaultResponse = json.data as VaultType[];
			const response = vaultResponse.map(x => {
				const name = decrypt({ input: x.entry_name, machine: enigma, vault_phrase: connexion.vault_phrase as string });
				const password = decrypt({ input: x.entry_password, machine: enigma, vault_phrase: connexion.vault_phrase as string });

				return {
					name, password,
					id: x.id
				}
			}) as VaultTranslatedType[];
			setVault(response);
			setFiltered(response);
		})()
	}, [updates])

	return (<div className="vault">
		<Search base={vault} setFiltered={setFiltered} />
		<div className="vaultcontainer">
			{filtered
				.sort((a, b) => Math.max(a.name.length, a.password.length) - Math.max(b.name.length, b.password.length))
				.map((element, i) => (
					<Card
					key={i}
					options={{
						connexion,
						setConnexion,
					}}
					increaser={increaseUpdate}
					card={element}></Card>
				))
			}
		</div>
		<Plus option={{ connexion, setConnexion }} increaser={increaseUpdate}/>
	</div>);
};

export default Vault;
