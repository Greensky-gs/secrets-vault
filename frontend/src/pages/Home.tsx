import Bar from "../components/Bar";
import { ConnexionOption } from '../core/types';

const Home = ({ connexion, setConnexion }: ConnexionOption) => {
	return (
		<div>
			<Bar connexion={connexion} setConnexion={setConnexion} />
		</div>
	);
}

export default Home;
