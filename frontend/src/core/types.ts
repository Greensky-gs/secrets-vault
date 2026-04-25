export type Connexion = {
	connected: boolean;
	username: string | null;
	user_id: number | null;
	api_url_base: string;
}
export type setConnexionCallback = React.Dispatch<React.SetStateAction<Connexion>>;

export type ConnexionOption = {
	connexion: Connexion,
	setConnexion: setConnexionCallback;
}
