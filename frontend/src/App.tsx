import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './styles/index.scss';

import Home from './pages/Home';
import Login from './pages/Login';
import { Connexion } from './core/types';
import User from './pages/User';
import Signup from './pages/Signup';
import { getSession } from './tools/session';

const App = () => {
	const [connexion, setConnexion] = useState({
		username: null,
		user_id: null,
		api_url_base: "http://127.47.47.1:3003",
		expires_at: null,
		connected: ((data: Connexion) => data.expires_at != null && data.expires_at.getTime() > new Date().getTime()),
		vault_phrase: null
	} as Connexion);

	const savedSession = getSession();
	if (savedSession != null) {
		connexion.username = savedSession.username;
		connexion.user_id = savedSession.user_id;
		connexion.expires_at = savedSession.expires_at;
	}

    return (
        <BrowserRouter>
            <Routes>
				<Route path="/" element={<Home connexion={connexion} setConnexion={setConnexion} />}></Route>
				<Route path="/login" element={<Login connexion={connexion} setConnexion={setConnexion} />}></Route>
				<Route path="/signup" element={<Signup connexion={connexion} setConnexion={setConnexion} />}></Route>
				<Route path="/user" element={<User connexion={connexion} setConnexion={setConnexion} />}></Route>
            </Routes>
        </BrowserRouter>
    );
};

export default App;
