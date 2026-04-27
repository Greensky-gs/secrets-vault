import { useNavigate } from "react-router-dom";
import { ConnexionOption } from "../core/types";
import { clearSession } from "../tools/session";

const LoginInfo = ({ connexion, setConnexion }: ConnexionOption) => {
	const navigate = useNavigate();
	const disconnect_callback = async() => {
		const res = await fetch(`${connexion.api_url_base}/account/disconnect`, {
			method: "GET"
		}).catch(console.log);
		if (!res) return;

		const data = await res.json();
		if (data?.message === 'ok') {
			connexion.username = null;
			connexion.expires_at = null;
			connexion.user_id = null;
			
			setConnexion(connexion);
			clearSession()
			navigate("/");
		}
	}

	return (<div className="logininfo">
		{
			connexion.connected(connexion)
			? (
				<div className="userinfo">
					<div className="username clickable" onClick={() => navigate("/user")}>{connexion.username}</div>
					<img className="logout clickable" src="./exit.png" onClick={disconnect_callback}></img>
				</div>
			)
			: (
				<div className="loginbutton clickable" onClick={() => navigate("/login")}>Login</div>
			)
		}
	</div>);
}

export default LoginInfo;
