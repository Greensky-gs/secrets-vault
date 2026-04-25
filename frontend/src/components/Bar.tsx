import { ConnexionOption } from "../core/types";
import LoginInfo from "./LoginInfo";

const Bar = (connexion: ConnexionOption) => {
	return (
		<div className="headbar">
			<p className="title">Secrets VAULT</p>
			<LoginInfo connexion={connexion.connexion} setConnexion={connexion.setConnexion} />
			<hr />
		</div>
	);
}

export default Bar;
