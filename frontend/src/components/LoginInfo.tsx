import { useNavigate } from "react-router-dom";
import { ConnexionOption } from "../core/types";

const LoginInfo = ({ connexion }: ConnexionOption) => {
	const navigate = useNavigate();

	return (<div className="logininfo">
		{
			connexion.connected
			? connexion.username
			: (
				<div className="loginbutton clickable" onClick={() => navigate("/login")}>Login</div>
			)
		}
	</div>);
}

export default LoginInfo;
