import { useNavigate } from "react-router-dom";
import { ConnexionOption } from "../core/types";
import Generator from "./Generator";
import LoginInfo from "./LoginInfo";

const Bar = (connexion: ConnexionOption) => {
	const navigate = useNavigate();
	return (
		<div className="headbar">
			<div className="components">
				<Generator />
				<p className="title clickable" onClick={() => navigate("/")}>Secrets VAULT</p>
				<LoginInfo connexion={connexion.connexion} setConnexion={connexion.setConnexion} />
			</div>
			<hr />
		</div>
	);
}

export default Bar;
