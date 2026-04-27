import { EnigmaMachine } from "../structures/Enigma";

export type Connexion = {
	username: string | null;
	user_id: number | null;
	api_url_base: string;
	expires_at: Date | null;
	connected: (data: Connexion) => boolean;
	vault_phrase: string | null;
	enigma: EnigmaMachine | null;
}
export type setConnexionCallback = React.Dispatch<React.SetStateAction<Connexion>>;

export type ConnexionOption = {
	connexion: Connexion,
	setConnexion: setConnexionCallback;
}

export type VaultType = {
	entry_name: string;
	entry_password: string;
	id: number;
	user_id: number;
}
export type VaultTranslatedType = {
	name: string;
	password: string;
	id: number;
}

export interface SearchOptions {
	base: VaultTranslatedType[];
	setFiltered: React.Dispatch<React.SetStateAction<VaultTranslatedType[]>>;
}
