export type Connexion = {
	username: string | null;
	user_id: number | null;
	api_url_base: string;
	expires_at: Date | null;
	connected: (data: Connexion) => boolean;
	vault_phrase: string | null;
}
export type setConnexionCallback = React.Dispatch<React.SetStateAction<Connexion>>;

export type ConnexionOption = {
	connexion: Connexion,
	setConnexion: setConnexionCallback;
}
