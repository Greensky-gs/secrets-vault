import { useState } from "react";
import { VaultTranslatedType } from "../core/types";

const Card = (card: VaultTranslatedType) => {
	const [show, setShowed] = useState(false);
	return (<div className="vaultcard">
		<div className="name">{card.name}</div>
		<div className="password" onClick={() => setShowed(!show)}>{show ? card.password : new Array(card.password.length).fill('').join('*')}</div>
	</div>);
}

export default Card;
