import { Connexion } from "../core/types";

export const saveSession = (connexion: Connexion) => {
	sessionStorage.setItem("toshi.center.connexion", JSON.stringify({
		username: connexion.username,
		expires_at: connexion.expires_at?.getTime?.(),
		user_id: connexion.user_id
	}));
}
export const getSession = () => {
	const item = sessionStorage.getItem("toshi.center.connexion");
	if (!item) return null;

	const data = JSON.parse(item);
	if (!data) return null;

	if (data.expires_at <= Date.now()) {
		sessionStorage.removeItem("toshi.center.connexion");
		return null;
	}

	return {
		username: data.username,
		expires_at: new Date(data.expires_at),
		user_id: data.user_id
	};
}
export const clearSession = () => {
	sessionStorage.removeItem("toshi.center.connexion");
}
