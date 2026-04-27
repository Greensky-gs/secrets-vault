import Bar from "../components/Bar";
import Vault from "../components/Vault";
import { ConnexionOption } from '../core/types';

const Home = ({ connexion, setConnexion }: ConnexionOption) => {
	return (
		<div>
			<Bar connexion={connexion} setConnexion={setConnexion} />
			<Vault connexion={connexion} setConnexion={setConnexion} />
		</div>
	);
}

export default Home;
