import { useNavigate } from "react-router-dom";
import { ConnexionOption } from "../core/types";
import LoginInfo from "./LoginInfo";

const Bar = (connexion: ConnexionOption) => {
	const navigate = useNavigate();
	return (
		<div className="headbar">
			<p className="title clickable" onClick={() => navigate("/")}>Secrets VAULT</p>
			<LoginInfo connexion={connexion.connexion} setConnexion={connexion.setConnexion} />
			<hr />
		</div>
	);
}

export default Bar;
